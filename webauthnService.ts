import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
  type VerifiedRegistrationResponse,
  type VerifiedAuthenticationResponse,
} from '@simplewebauthn/server';

const RP_ID = process.env.WEBAUTHN_RP_ID || 'localhost';
const RP_NAME = 'Aegis-AI Platform';
const ORIGIN = process.env.WEBAUTHN_ORIGIN || 'http://localhost:3000';

/**
 * Generate WebAuthn registration options
 */
export async function generateWebAuthnRegistrationOptions(userId: string, userEmail: string) {
  try {
    const options = await generateRegistrationOptions({
      rpID: RP_ID,
      rpName: RP_NAME,
      userID: Buffer.from(userId),
      userName: userEmail,
      userDisplayName: userEmail,
      attestationType: 'none',
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
    });

    return options;
  } catch (error) {
    console.error('Error generating WebAuthn registration options:', error);
    throw new Error('Failed to generate WebAuthn registration options');
  }
}

/**
 * Verify WebAuthn registration response
 */
export async function verifyWebAuthnRegistration(
  credential: any,
  expectedChallenge: string
): Promise<VerifiedRegistrationResponse | null> {
  try {
    const verification = await verifyRegistrationResponse({
      response: credential,
      expectedChallenge: expectedChallenge,
      expectedRPID: RP_ID,
      expectedOrigin: ORIGIN,
    });

    return verification;
  } catch (error) {
    console.error('Error verifying WebAuthn registration:', error);
    return null;
  }
}

/**
 * Generate WebAuthn authentication options
 */
export async function generateWebAuthnAuthenticationOptions(allowCredentials?: string[]) {
  try {
    const options = await generateAuthenticationOptions({
      rpID: RP_ID,
      allowCredentials: allowCredentials?.map(id => ({
        id: id,
        transports: ['usb', 'ble', 'nfc', 'internal'] as const,
      })),
      userVerification: 'preferred',
    });

    return options;
  } catch (error) {
    console.error('Error generating WebAuthn authentication options:', error);
    throw new Error('Failed to generate WebAuthn authentication options');
  }
}

/**
 * Verify WebAuthn authentication response
 */
export async function verifyWebAuthnAuthentication(
  credential: any,
  expectedChallenge: string,
  storedPublicKey: string,
  storedCounter: number
): Promise<VerifiedAuthenticationResponse | null> {
  try {
    const verification = await verifyAuthenticationResponse({
      response: credential,
      expectedChallenge: expectedChallenge,
      expectedRPID: RP_ID,
      expectedOrigin: ORIGIN,
      credential: {
        id: credential.id,
        publicKey: Buffer.from(storedPublicKey, 'base64'),
        counter: storedCounter,
        transports: credential.response.transports,
      },
    });

    return verification;
  } catch (error) {
    console.error('Error verifying WebAuthn authentication:', error);
    return null;
  }
}

/**
 * Encode credential ID to base64
 */
export function encodeCredentialId(buffer: ArrayBuffer): string {
  return Buffer.from(buffer).toString('base64');
}

/**
 * Decode credential ID from base64
 */
export function decodeCredentialId(encoded: string): ArrayBuffer {
  return Buffer.from(encoded, 'base64').buffer;
}
