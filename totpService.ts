import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY = process.env.JWT_SECRET || 'default-secret-key';
const TOTP_WINDOW = 1; // Allow 1 time window before/after

/**
 * Generate TOTP secret
 */
export function generateTotpSecret(email: string): {
  secret: string;
  qrCode: string;
} {
  const secret = speakeasy.generateSecret({
    name: `Aegis-AI (${email})`,
    issuer: 'Aegis-AI',
    length: 32,
  });

  return {
    secret: secret.base32,
    qrCode: secret.otpauth_url || '',
  };
}

/**
 * Generate QR code data URL
 */
export async function generateQRCodeDataUrl(otpauthUrl: string): Promise<string> {
  try {
    return await QRCode.toDataURL(otpauthUrl);
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
}

/**
 * Verify TOTP token
 */
export function verifyTotpToken(secret: string, token: string): boolean {
  try {
    const verified = speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
      window: TOTP_WINDOW,
    });
    return verified;
  } catch (error) {
    console.error('Error verifying TOTP token:', error);
    return false;
  }
}

/**
 * Encrypt TOTP secret for storage
 */
export function encryptTotpSecret(secret: string): string {
  return CryptoJS.AES.encrypt(secret, ENCRYPTION_KEY).toString();
}

/**
 * Decrypt TOTP secret from storage
 */
export function decryptTotpSecret(encryptedSecret: string): string {
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedSecret, ENCRYPTION_KEY).toString(CryptoJS.enc.Utf8);
    return decrypted;
  } catch (error) {
    console.error('Error decrypting TOTP secret:', error);
    throw new Error('Failed to decrypt TOTP secret');
  }
}

/**
 * Validate OTP format (6 digits)
 */
export function validateOtpFormat(otp: string): boolean {
  return /^\d{6}$/.test(otp);
}
