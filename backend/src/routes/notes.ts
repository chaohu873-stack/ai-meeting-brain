import { Router } from 'express';
import { db } from '../db/index.js';
import { notes } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = Router();

router.get('/meeting/:meetingId', async (req, res) => {
  const meetingId = Number(req.params.meetingId);
  const rows = await db.select().from(notes).where(eq(notes.meetingId, meetingId));
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { meetingId, rawContent } = req.body;
  const result = db.insert(notes).values({ meetingId, rawContent }).returning().get();
  res.status(201).json(result);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { rawContent, aiSummary } = req.body;
  const updates: Record<string, unknown> = {};
  if (rawContent !== undefined) updates.rawContent = rawContent;
  if (aiSummary !== undefined) updates.aiSummary = aiSummary;

  const result = db.update(notes).set(updates).where(eq(notes.id, id)).returning().get();
  res.json(result);
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  db.delete(notes).where(eq(notes.id, id)).run();
  res.status(204).end();
});

export default router;
