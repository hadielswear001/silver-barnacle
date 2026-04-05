import bcryptjs from 'bcryptjs';

const SALT_ROUNDS = 10;

/**
 * Hash a backup code for storage
 */
export async function hashBackupCode(code: string): Promise<string> {
  return bcryptjs.hash(code, SALT_ROUNDS);
}

/**
 * Verify a backup code against a hash
 */
export async function verifyBackupCode(code: string, hash: string): Promise<boolean> {
  return bcryptjs.compare(code, hash);
}

/**
 * Generate formatted backup codes (5-5 format for readability)
 */
export function formatBackupCode(code: string): string {
  // Format as XXXXX-XXXXX
  return `${code.substring(0, 5)}-${code.substring(5)}`;
}

/**
 * Parse formatted backup code back to original format
 */
export function parseFormattedBackupCode(formatted: string): string {
  return formatted.replace('-', '');
}

/**
 * Validate backup code format
 */
export function validateBackupCodeFormat(code: string): boolean {
  // Should be 10 hex characters (with or without hyphen)
  const cleaned = code.replace('-', '');
  return /^[A-Fa-f0-9]{10}$/.test(cleaned);
}
