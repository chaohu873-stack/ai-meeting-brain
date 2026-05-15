import { Router } from 'express';
import { db } from '../db/index.js';
import { meetings, notes, todos } from '../db/schema.js';
import { like, or } from 'drizzle-orm';

const router = Router();

router.get('/', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ meetings: [], notes: [], todos: [] });

  const pattern = `%${q}%`;

  const matchedMeetings = await db.select().from(meetings).where(
    or(like(meetings.title, pattern), like(meetings.agenda, pattern), like(meetings.participants, pattern))
  );

  const matchedNotes = await db.select().from(notes).where(
    or(like(notes.rawContent, pattern), like(notes.aiSummary, pattern))
  );

  const matchedTodos = await db.select().from(todos).where(
    or(like(todos.content, pattern), like(todos.assignee, pattern))
  );

  res.json({
    meetings: matchedMeetings,
    notes: matchedNotes,
    todos: matchedTodos,
  });
});

export default router;
