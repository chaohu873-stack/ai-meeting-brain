import { Router } from 'express';
import { db } from '../db/index.js';
import { meetingRelations, meetings } from '../db/schema.js';
import { eq, or } from 'drizzle-orm';

const router = Router();

router.get('/meeting/:meetingId', async (req, res) => {
  const meetingId = Number(req.params.meetingId);
  const rows = await db.select()
    .from(meetingRelations)
    .where(or(eq(meetingRelations.meetingId, meetingId), eq(meetingRelations.relatedMeetingId, meetingId)));

  const relatedIds = new Set<number>();
  for (const r of rows) {
    if (r.meetingId !== meetingId) relatedIds.add(r.meetingId);
    if (r.relatedMeetingId !== meetingId) relatedIds.add(r.relatedMeetingId);
  }

  const relatedMeetings = relatedIds.size > 0
    ? await db.select().from(meetings).where(or(...[...relatedIds].map(id => eq(meetings.id, id))))
    : [];

  res.json({ relations: rows, relatedMeetings });
});

router.post('/', async (req, res) => {
  const { meetingId, relatedMeetingId, relationType, confidence } = req.body;
  const result = db.insert(meetingRelations).values({
    meetingId, relatedMeetingId, relationType, confidence,
  }).returning().get();
  res.status(201).json(result);
});

export default router;
