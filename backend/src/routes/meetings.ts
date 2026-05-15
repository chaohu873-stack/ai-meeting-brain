import { Router } from 'express';
import { db } from '../db/index.js';
import { meetings, notes, todos } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = Router();

router.get('/', async (_req, res) => {
  const rows = await db.select().from(meetings).orderBy(meetings.datetime);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const [meeting] = await db.select().from(meetings).where(eq(meetings.id, id));
  if (!meeting) return res.status(404).json({ error: 'Not found' });

  const meetingNotes = await db.select().from(notes).where(eq(notes.meetingId, id));
  const meetingTodos = await db.select().from(todos).where(eq(todos.meetingId, id));

  res.json({ ...meeting, notes: meetingNotes, todos: meetingTodos });
});

router.post('/', async (req, res) => {
  const { title, datetime, agenda, participants, checklist } = req.body;
  const result = db.insert(meetings).values({
    title, datetime, agenda, participants,
    checklist: checklist ? JSON.stringify(checklist) : '[]',
  }).returning().get();
  res.status(201).json(result);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { title, datetime, status, agenda, participants, checklist } = req.body;
  const updates: Record<string, unknown> = {};
  if (title !== undefined) updates.title = title;
  if (datetime !== undefined) updates.datetime = datetime;
  if (status !== undefined) updates.status = status;
  if (agenda !== undefined) updates.agenda = agenda;
  if (participants !== undefined) updates.participants = participants;
  if (checklist !== undefined) updates.checklist = JSON.stringify(checklist);

  const result = db.update(meetings).set(updates).where(eq(meetings.id, id)).returning().get();
  res.json(result);
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  db.delete(meetings).where(eq(meetings.id, id)).run();
  res.status(204).end();
});

export default router;
