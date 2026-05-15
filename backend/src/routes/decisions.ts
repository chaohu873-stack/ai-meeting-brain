import { Router } from 'express';
import { db } from '../db/index.js';
import { decisions, meetings } from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';

const router = Router();

router.get('/', async (_req, res) => {
  const rows = await db.select({
    decision: decisions,
    meetingTitle: meetings.title,
    meetingDatetime: meetings.datetime,
  })
    .from(decisions)
    .leftJoin(meetings, eq(decisions.meetingId, meetings.id))
    .orderBy(desc(decisions.createdAt));

  const byTopic: Record<string, Array<typeof rows[0]>> = {};
  for (const r of rows) {
    (byTopic[r.decision.topic] ??= []).push(r);
  }
  res.json({ all: rows, byTopic });
});

router.get('/timeline/:topic', async (req, res) => {
  const topic = decodeURIComponent(req.params.topic);
  const rows = await db.select({
    decision: decisions,
    meetingTitle: meetings.title,
    meetingDatetime: meetings.datetime,
  })
    .from(decisions)
    .leftJoin(meetings, eq(decisions.meetingId, meetings.id))
    .where(eq(decisions.topic, topic))
    .orderBy(decisions.createdAt);
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { meetingId, content, topic, status, relatedDecisionId } = req.body;
  const result = db.insert(decisions).values({
    meetingId, content, topic, status, relatedDecisionId,
  }).returning().get();
  res.status(201).json(result);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { content, topic, status, relatedDecisionId } = req.body;
  const updates: Record<string, unknown> = {};
  if (content !== undefined) updates.content = content;
  if (topic !== undefined) updates.topic = topic;
  if (status !== undefined) updates.status = status;
  if (relatedDecisionId !== undefined) updates.relatedDecisionId = relatedDecisionId;

  const result = db.update(decisions).set(updates).where(eq(decisions.id, id)).returning().get();
  res.json(result);
});

router.delete('/:id', async (req, res) => {
  db.delete(decisions).where(eq(decisions.id, Number(req.params.id))).run();
  res.status(204).end();
});

export default router;
