import { Router } from 'express';
import { db } from '../db/index.js';
import { todos } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = Router();

router.get('/', async (_req, res) => {
  const rows = await db.select().from(todos).orderBy(todos.createdAt);
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { meetingId, noteId, content, assignee, dueDate, priority } = req.body;
  const result = db.insert(todos).values({
    meetingId, noteId, content, assignee, dueDate, priority,
  }).returning().get();
  res.status(201).json(result);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { content, assignee, dueDate, priority, status } = req.body;
  const updates: Record<string, unknown> = {};
  if (content !== undefined) updates.content = content;
  if (assignee !== undefined) updates.assignee = assignee;
  if (dueDate !== undefined) updates.dueDate = dueDate;
  if (priority !== undefined) updates.priority = priority;
  if (status !== undefined) updates.status = status;

  const result = db.update(todos).set(updates).where(eq(todos.id, id)).returning().get();
  res.json(result);
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  db.delete(todos).where(eq(todos.id, id)).run();
  res.status(204).end();
});

export default router;
