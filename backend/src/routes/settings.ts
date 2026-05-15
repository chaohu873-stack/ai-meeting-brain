import { Router } from 'express';
import { db } from '../db/index.js';
import { settings } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = Router();

router.get('/', async (_req, res) => {
  const rows = await db.select().from(settings);
  const obj: Record<string, string> = {};
  for (const r of rows) obj[r.key] = r.value ?? '';
  res.json(obj);
});

router.put('/:key', async (req, res) => {
  const { key } = req.params;
  const { value } = req.body;

  const existing = await db.select().from(settings).where(eq(settings.key, key));
  if (existing.length > 0) {
    db.update(settings).set({ value }).where(eq(settings.key, key)).run();
  } else {
    db.insert(settings).values({ key, value }).run();
  }
  res.json({ key, value });
});

export default router;
