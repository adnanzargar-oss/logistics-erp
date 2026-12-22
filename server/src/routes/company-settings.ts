import { Router, Request, Response } from 'express';
import db from '../database.js';
import { authenticate } from '../middleware/auth.js';

export const companySettingsRouter = Router();

// Get all company settings
companySettingsRouter.get('/', authenticate, (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT key, value FROM company_settings').all() as { key: string; value: string }[];
  const settings: Record<string, string> = {};
  for (const row of rows) {
    settings[row.key] = row.value;
  }
  res.json(settings);
});

// Update company settings
companySettingsRouter.put('/', authenticate, (req: Request, res: Response) => {
  const settings = req.body as Record<string, string>;
  try {
    const upsert = db.prepare(`
      INSERT INTO company_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `);
    const tx = db.transaction(() => {
      for (const [key, value] of Object.entries(settings)) {
        upsert.run(key, value);
      }
    });
    tx();
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});
