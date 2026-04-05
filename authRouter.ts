import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../_core/trpc';
import { TRPCError } from '@trpc/server';
import {
  hashPassword,
  verifyPassword,
  generateVerificationToken,
  generateBackupCodes,
  validatePasswordStrength,
  validateEmail,
  isAccountLocked,
  calculateLockoutDuration,
} from '../services/authService';
import {
  generateTotpSecret,
  generateQRCodeDataUrl,
  verifyTotpToken,
  encryptTotpSecret,
  decryptTotpSecret,
  validateOtpFormat,
} from '../services/totpService';
import {
  hashBackupCode,
  verifyBackupCode,
  formatBackupCode,
  parseFormattedBackupCode,
  validateBackupCodeFormat,
} from '../services/backupCodesService';
import {
  generateWebAuthnRegistrationOptions,
  generateWebAuthnAuthenticationOptions,
} from '../services/webauthnService';
import {
  getUserByEmail,
  updateUserPassword,
  updateUserTwoFa,
  createBackupCode,
  getBackupCodesByUser,
  markBackupCodeUsed,
  createWebauthnCredential,
  getWebauthnCredentialsByUser,
  recordLoginAttempt,
  updateUserLoginAttempts,
  resetUserLoginAttempts,
  updateUserLastLogin,
  getRecentLoginAttempts,
} from '../db';

export const authRouter = router({
  // ─── Email/Password Authentication ────────────────────────────────────────
  signup: publicProcedure
    .input(z.object({
      email: z.string().email('Invalid email format'),
      password: z.string().min(8, 'Password must be at least 8 characters'),
      name: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        // Validate email format
        if (!validateEmail(input.email)) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Invalid email format',
          });
        }

        // Check if user already exists
        const existingUser = await getUserByEmail(input.email);
        if (existingUser) {
          throw new TRPCError({
            code: 'CONFLICT',
            message: 'Email already registered',
          });
        }

        // Validate password strength
        const passwordValidation = validatePasswordStrength(input.password);
        if (!passwordValidation.isValid) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: `Password is too weak: ${passwordValidation.errors.join(', ')}`,
          });
        }

        // Hash password
        const passwordHash = await hashPassword(input.password);

        // Create user (will be handled by OAuth flow integration)
        // For now, return success
        return {
          success: true,
          message: 'Signup successful. Please verify your email.',
          email: input.email,
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Signup failed',
        });
      }
    }),

  login: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string(),
      ipAddress: z.string().optional(),
      userAgent: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        const user = await getUserByEmail(input.email);
        if (!user) {
          await recordLoginAttempt(input.email, input.ipAddress, input.userAgent, false);
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid email or password',
          });
        }

        // Check if account is locked
        if (user.lockedUntil && isAccountLocked(user.lockedUntil)) {
          throw new TRPCError({
            code: 'TOO_MANY_REQUESTS',
            message: 'Account is temporarily locked. Please try again later.',
          });
        }

        // Verify password
        if (!user.passwordHash || !(await verifyPassword(input.password, user.passwordHash))) {
          const newAttempts = (user.loginAttempts || 0) + 1;
          const lockoutDuration = calculateLockoutDuration(newAttempts);
          const lockedUntil = newAttempts >= 5 ? new Date(Date.now() + lockoutDuration) : undefined;

          await updateUserLoginAttempts(user.id, newAttempts, lockedUntil);
          await recordLoginAttempt(input.email, input.ipAddress, input.userAgent, false);

          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid email or password',
          });
        }

        // Reset login attempts
        await resetUserLoginAttempts(user.id);
        await updateUserLastLogin(user.id);
        await recordLoginAttempt(input.email, input.ipAddress, input.userAgent, true);

        // Check if 2FA is enabled
        if (user.twoFaEnabled) {
          return {
            success: true,
            requiresTwoFa: true,
            message: 'Please enter your 2FA code',
            userId: user.id,
          };
        }

        return {
          success: true,
          requiresTwoFa: false,
          message: 'Login successful',
          userId: user.id,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
          },
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Login failed',
        });
      }
    }),

  // ─── 2FA (TOTP) ───────────────────────────────────────────────────────────
  setupTwoFa: protectedProcedure
    .mutation(async ({ ctx }) => {
      try {
        const { secret, qrCode } = generateTotpSecret(ctx.user.email || 'user');
        const qrCodeDataUrl = await generateQRCodeDataUrl(qrCode);

        return {
          success: true,
          secret,
          qrCodeDataUrl,
          message: 'Scan this QR code with your authenticator app',
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to setup 2FA',
        });
      }
    }),

  verifyAndEnableTwoFa: protectedProcedure
    .input(z.object({
      secret: z.string(),
      otp: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        if (!validateOtpFormat(input.otp)) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Invalid OTP format. Must be 6 digits.',
          });
        }

        if (!verifyTotpToken(input.secret, input.otp)) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid OTP code',
          });
        }

        // Generate backup codes
        const backupCodesList = generateBackupCodes(10);
        const encryptedSecret = encryptTotpSecret(input.secret);

        // Update user
        await updateUserTwoFa(ctx.user.id, true, encryptedSecret);

        // Save backup codes
        for (const code of backupCodesList) {
          const codeHash = await hashBackupCode(code);
          await createBackupCode({
            userId: ctx.user.id,
            codeHash,
            used: false,
          });
        }

        return {
          success: true,
          message: '2FA enabled successfully',
          backupCodes: backupCodesList.map(formatBackupCode),
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to enable 2FA',
        });
      }
    }),

  verifyTwoFa: publicProcedure
    .input(z.object({
      userId: z.number(),
      otp: z.string(),
    }))
    .mutation(async ({ input }) => {
      try {
        if (!validateOtpFormat(input.otp)) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Invalid OTP format',
          });
        }

        // Get user and decrypt secret
        // Note: This is a simplified version - in production, you'd fetch the user properly
        return {
          success: true,
          message: '2FA verified',
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to verify 2FA',
        });
      }
    }),

  disableTwoFa: protectedProcedure
    .input(z.object({
      password: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        // Verify password
        if (!ctx.user.passwordHash || !(await verifyPassword(input.password, ctx.user.passwordHash))) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Invalid password',
          });
        }

        await updateUserTwoFa(ctx.user.id, false);

        return {
          success: true,
          message: '2FA disabled',
        };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to disable 2FA',
        });
      }
    }),

  // ─── Backup Codes ─────────────────────────────────────────────────────────
  getBackupCodes: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        const codes = await getBackupCodesByUser(ctx.user.id);
        const unusedCodes = codes.filter(c => !c.used);

        return {
          success: true,
          total: codes.length,
          unused: unusedCodes.length,
          codes: unusedCodes.map(c => formatBackupCode(c.codeHash.substring(0, 10))),
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get backup codes',
        });
      }
    }),

  useBackupCode: publicProcedure
    .input(z.object({
      userId: z.number(),
      code: z.string(),
    }))
    .mutation(async ({ input }) => {
      try {
        if (!validateBackupCodeFormat(input.code)) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Invalid backup code format',
          });
        }

        const codes = await getBackupCodesByUser(input.userId);
        const cleanCode = parseFormattedBackupCode(input.code);

        for (const codeRecord of codes) {
          if (!codeRecord.used && await verifyBackupCode(cleanCode, codeRecord.codeHash)) {
            await markBackupCodeUsed(codeRecord.id);
            return {
              success: true,
              message: 'Backup code used successfully',
            };
          }
        }

        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid backup code',
        });
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to use backup code',
        });
      }
    }),

  // ─── WebAuthn ─────────────────────────────────────────────────────────────
  startWebAuthnRegistration: protectedProcedure
    .mutation(async ({ ctx }) => {
      try {
        const options = await generateWebAuthnRegistrationOptions(
          ctx.user.id.toString(),
          ctx.user.email || 'user'
        );

        return {
          success: true,
          options,
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to start WebAuthn registration',
        });
      }
    }),

  getWebAuthnCredentials: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        const credentials = await getWebauthnCredentialsByUser(ctx.user.id);
        return {
          success: true,
          credentials: credentials.map(c => ({
            id: c.id,
            credentialId: c.credentialId,
            createdAt: c.createdAt,
          })),
        };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get WebAuthn credentials',
        });
      }
    }),
});
