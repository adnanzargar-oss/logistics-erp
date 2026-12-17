import { generateSecret as genSecret, verifySync, generateURI } from 'otplib';
import QRCode from 'qrcode';
import crypto from 'crypto';

const ISSUER = 'PlanetERP';

/** Generate a random TOTP secret (base32) */
export function generateSecret(): string {
  return genSecret();
}

/** Generate backup codes (8 codes, 8 chars each) */
export function generateBackupCodes(): string[] {
  const codes: string[] = [];
  for (let i = 0; i < 8; i++) {
    codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
  }
  return codes;
}

/** Build TOTP authenticator URL (otpauth://) */
export function getOtpauthUrl(username: string, secret: string): string {
  return generateURI({ issuer: ISSUER, label: username, secret });
}

/** Generate QR code data URL for the otpauth URL */
export async function generateQrCode(otpauthUrl: string): Promise<string> {
  return QRCode.toDataURL(otpauthUrl);
}

/** Verify a TOTP token (6 digits) against a secret */
export function verifyToken(secret: string, token: string): boolean {
  const result = verifySync({ token, secret });
  return result.valid === true;
}

/** Verify a backup code (exact match) */
export function verifyBackupCode(storedCodes: string | null | undefined, code: string): boolean {
  if (!storedCodes) return false;
  try {
    const codes: string[] = JSON.parse(storedCodes);
    return codes.includes(code.toUpperCase());
  } catch {
    return false;
  }
}

/** Remove a used backup code from the list */
export function removeBackupCode(storedCodes: string | null | undefined, code: string): string | null {
  if (!storedCodes) return null;
  try {
    const codes: string[] = JSON.parse(storedCodes);
    const idx = codes.indexOf(code.toUpperCase());
    if (idx === -1) return null;
    codes.splice(idx, 1);
    return codes.length ? JSON.stringify(codes) : null;
  } catch {
    return null;
  }
}
