import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const meetings = sqliteTable('meetings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  datetime: text('datetime').notNull(),
  status: text('status', { enum: ['upcoming', 'ongoing', 'finished'] }).notNull().default('upcoming'),
  agenda: text('agenda').default(''),
  participants: text('participants').default(''),
  checklist: text('checklist').default('[]'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

export const notes = sqliteTable('notes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  meetingId: integer('meeting_id').notNull().references(() => meetings.id, { onDelete: 'cascade' }),
  rawContent: text('raw_content').default(''),
  aiSummary: text('ai_summary').default(''),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

export const todos = sqliteTable('todos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  meetingId: integer('meeting_id').references(() => meetings.id, { onDelete: 'cascade' }),
  noteId: integer('note_id').references(() => notes.id, { onDelete: 'set null' }),
  content: text('content').notNull(),
  assignee: text('assignee').default(''),
  dueDate: text('due_date'),
  priority: text('priority', { enum: ['low', 'medium', 'high'] }).notNull().default('medium'),
  status: text('status', { enum: ['pending', 'in_progress', 'done'] }).notNull().default('pending'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

export const decisions = sqliteTable('decisions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  meetingId: integer('meeting_id').notNull().references(() => meetings.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  topic: text('topic').notNull(),
  status: text('status', { enum: ['proposed', 'discussed', 'decided', 'revised'] }).notNull().default('proposed'),
  relatedDecisionId: integer('related_decision_id'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

export const meetingRelations = sqliteTable('meeting_relations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  meetingId: integer('meeting_id').notNull().references(() => meetings.id, { onDelete: 'cascade' }),
  relatedMeetingId: integer('related_meeting_id').notNull().references(() => meetings.id, { onDelete: 'cascade' }),
  relationType: text('relation_type', { enum: ['follow_up', 'same_topic', 'reference'] }).notNull(),
  confidence: integer('confidence').default(80),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

export const settings = sqliteTable('settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().unique(),
  value: text('value').default(''),
});
