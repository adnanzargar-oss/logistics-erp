import { Router, Request, Response } from 'express';
import db from '../database.js';
import {
  generateToken,
  authenticate,
  requireSuperAdmin,
} from '../middleware/auth.js';
import {
  generateSecret,
  generateBackupCodes,
  getOtpauthUrl,
  generateQrCode,
  verifyToken,
  verifyBackupCode,
  removeBackupCode,
} from '../services/totp.js';

export const twoFactorRouter = Router();

/** Get 2FA status for current user */
twoFactorRouter.get('/status', authenticate, async (req: Request, res: Response) => {
  const user = (req as any).user as any;
  const row = db.prepare('SELECT totp_enabled FROM users WHERE id = ?').get(user.id) as any;
  res.json({ enabled: !!row?.totp_enabled });
});

/** Enroll 2FA: generate secret + QR code (requires full auth) */
twoFactorRouter.post('/enroll', authenticate, async (req: Request, res: Response) => {
  const user = (req as any).user as any;
  if ((req as any).isTempAuth) {
    return res.status(403).json({ error: 'Full authentication required' });
  }
  const existing = db.prepare('SELECT totp_secret, totp_enabled FROM users WHERE id = ?').get(user.id) as any;
  if (existing?.totp_enabled) {
    return res.status(400).json({ error: '2FA already enabled' });
  }
  const secret = generateSecret();
  const otpauthUrl = getOtpauthUrl(user.username, secret);
  const qrCode = await generateQrCode(otpauthUrl);
  // Store secret temporarily (unverified) — enable only after verify-enroll
  db.prepare('UPDATE users SET totp_secret = ? WHERE id = ?').run(secret, user.id);
  res.json({ secret, qrCode, otpauthUrl });
});

/** Enable 2FA: verify OTP + save backup codes (requires full auth) */
twoFactorRouter.post('/enable', authenticate, async (req: Request, res: Response) => {
  const user = (req as any).user as any;
  if ((req as any).isTempAuth) {
    return res.status(403).json({ error: 'Full authentication required' });
  }
  const { token } = req.body as { token?: string };
  if (!token) return res.status(400).json({ error: 'Token is required' });
  const row = db.prepare('SELECT totp_secret FROM users WHERE id = ?').get(user.id) as any;
  if (!row?.totp_secret) {
    return res.status(400).json({ error: 'No enrollment in progress' });
  }
  if (!verifyToken(row.totp_secret, token)) {
    return res.status(400).json({ error: 'Invalid token' });
  }
  const codes = generateBackupCodes();
  db.prepare(
    'UPDATE users SET totp_enabled = 1, backup_codes = ? WHERE id = ?'
  ).run(JSON.stringify(codes), user.id);
  res.json({ success: true, backupCodes: codes });
});

/** Disable 2FA (requires full auth + password) */
twoFactorRouter.post('/disable', authenticate, async (req: Request, res: Response) => {
  const user = (req as any).user as any;
  if ((req as any).isTempAuth) {
    return res.status(403).json({ error: 'Full authentication required' });
  }
  const { password } = req.body as { password?: string };
  if (!password) return res.status(400).json({ error: 'Password is required' });
  const row = db.prepare('SELECT password FROM users WHERE id = ?').get(user.id) as any;
  const bcrypt = await import('bcryptjs');
  if (!row || !bcrypt.compareSync(password, row.password)) {
    return res.status(401).json({ error: 'Invalid password' });
  }
  db.prepare('UPDATE users SET totp_enabled = 0, totp_secret = NULL, backup_codes = NULL WHERE id = ?').run(user.id);
  res.json({ success: true });
});

/** Verify OTP during login (step 2 — requires temp token) */
twoFactorRouter.post('/login', authenticate, async (req: Request, res: Response) => {
  const user = (req as any).user as any;
  if (!(req as any).isTempAuth) {
    return res.status(403).json({ error: '2FA login requires a pending session' });
  }
  const { token, backupCode } = req.body as { token?: string; backupCode?: string };
  const row = db.prepare('SELECT totp_secret, totp_enabled, backup_codes FROM users WHERE id = ?').get(user.id) as any;
  if (!row?.totp_enabled) {
    return res.status(400).json({ error: '2FA not enabled' });
  }
  let verified = false;
  let newBackupCodes: string | null = null;
  if (token) {
    verified = verifyToken(row.totp_secret, token);
  } else if (backupCode) {
    if (verifyBackupCode(row.backup_codes, backupCode)) {
      verified = true;
      newBackupCodes = removeBackupCode(row.backup_codes, backupCode);
      if (newBackupCodes !== null) {
        db.prepare('UPDATE users SET backup_codes = ? WHERE id = ?').run(newBackupCodes, user.id);
      }
    }
  }
  if (!verified) {
    return res.status(400).json({ error: 'Invalid token or backup code' });
  }
  const fullToken = generateToken({
    id: user.id,
    username: user.username,
    role: row.role || user.role,
    allowed_modules: JSON.parse(row.allowed_modules || '[]'),
  });
  res.json({ success: true, token: fullToken });
});
