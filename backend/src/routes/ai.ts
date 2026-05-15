import { Router } from 'express';
import { db } from '../db/index.js';
import { settings, todos, decisions, meetings, notes } from '../db/schema.js';
import { eq, lt, and, ne, desc } from 'drizzle-orm';
import OpenAI from 'openai';

const router = Router();

async function getOpenAIClient(): Promise<OpenAI | null> {
  const rows = await db.select().from(settings).where(eq(settings.key, 'openai_api_key'));
  const apiKey = rows[0]?.value;
  if (!apiKey) return null;
  const baseRows = await db.select().from(settings).where(eq(settings.key, 'openai_base_url'));
  const baseURL = baseRows[0]?.value || undefined;
  return new OpenAI({ apiKey, baseURL: baseURL || undefined });
}

async function getModel(): Promise<string> {
  const rows = await db.select().from(settings).where(eq(settings.key, 'openai_model'));
  return rows[0]?.value || 'deepseek-v4-pro';
}

router.post('/summarize', async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: '缺少会议记录内容' });
  const client = await getOpenAIClient();
  if (!client) return res.status(400).json({ error: '请先在设置中配置 API Key' });
  try {
    const model = await getModel();
    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: '你是一个专业的会议助手。请根据提供的会议记录，生成一份简洁的会议纪要摘要。包含：1) 会议主题 2) 关键讨论点 3) 达成的决议 4) 后续行动计划。用中文回复，使用 Markdown 格式。' },
        { role: 'user', content },
      ],
    });
    res.json({ summary: response.choices[0]?.message?.content || '' });
  } catch (e: unknown) {
    res.status(500).json({ error: e instanceof Error ? e.message : 'AI 服务调用失败' });
  }
});

router.post('/extract-todos', async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: '缺少会议记录内容' });
  const client = await getOpenAIClient();
  if (!client) return res.status(400).json({ error: '请先在设置中配置 API Key' });
  try {
    const model = await getModel();
    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: `你是一个专业的会议助手。请从会议记录中提取所有待办事项。以 JSON 数组返回，每项包含：
- content: 待办内容
- assignee: 负责人（如果能识别出来，否则空字符串）
- priority: 优先级（high/medium/low）
- dueDate: 截止日期（如果能识别出来，格式 YYYY-MM-DD，否则 null）
只返回 JSON 数组，不要其他内容。` },
        { role: 'user', content },
      ],
    });
    const text = response.choices[0]?.message?.content || '[]';
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    res.json({ todos: jsonMatch ? JSON.parse(jsonMatch[0]) : [] });
  } catch (e: unknown) {
    res.status(500).json({ error: e instanceof Error ? e.message : 'AI 服务调用失败' });
  }
});

router.post('/extract-decisions', async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: '缺少会议记录内容' });
  const client = await getOpenAIClient();
  if (!client) return res.status(400).json({ error: '请先在设置中配置 API Key' });
  try {
    const model = await getModel();
    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: `你是一个专业的会议助手。请从会议记录中提取所有决策和讨论议题。以 JSON 数组返回，每项包含：
- content: 决策/讨论的具体内容
- topic: 归属议题（用简短关键词，如"用户体系方案"、"Q3预算"、"技术选型"）
- status: 状态（proposed=刚提出/discussed=讨论中/decided=已决定/revised=已修改）
只返回 JSON 数组，不要其他内容。` },
        { role: 'user', content },
      ],
    });
    const text = response.choices[0]?.message?.content || '[]';
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    res.json({ decisions: jsonMatch ? JSON.parse(jsonMatch[0]) : [] });
  } catch (e: unknown) {
    res.status(500).json({ error: e instanceof Error ? e.message : 'AI 服务调用失败' });
  }
});

router.get('/risks', async (_req, res) => {
  const now = new Date().toISOString().slice(0, 10);

  const overdueTodos = await db.select({
    todo: todos,
    meetingTitle: meetings.title,
  })
    .from(todos)
    .leftJoin(meetings, eq(todos.meetingId, meetings.id))
    .where(and(ne(todos.status, 'done'), lt(todos.dueDate, now)));

  const allDecisions = await db.select({
    decision: decisions,
    meetingTitle: meetings.title,
    meetingDatetime: meetings.datetime,
  })
    .from(decisions)
    .leftJoin(meetings, eq(decisions.meetingId, meetings.id))
    .orderBy(desc(decisions.createdAt));

  const topicCounts: Record<string, { count: number; hasDecided: boolean; latestStatus: string }> = {};
  for (const r of allDecisions) {
    const t = r.decision.topic;
    if (!topicCounts[t]) topicCounts[t] = { count: 0, hasDecided: false, latestStatus: '' };
    topicCounts[t].count++;
    if (r.decision.status === 'decided') topicCounts[t].hasDecided = true;
    if (!topicCounts[t].latestStatus) topicCounts[t].latestStatus = r.decision.status;
  }
  const stalledTopics = Object.entries(topicCounts)
    .filter(([, v]) => v.count >= 2 && !v.hasDecided)
    .map(([topic, v]) => ({ topic, discussionCount: v.count, latestStatus: v.latestStatus }));

  const pendingTodos = await db.select().from(todos).where(ne(todos.status, 'done'));
  const assigneeLoad: Record<string, number> = {};
  for (const t of pendingTodos) {
    const a = t.assignee || '未分配';
    assigneeLoad[a] = (assigneeLoad[a] || 0) + 1;
  }

  res.json({
    overdueTodos,
    stalledTopics,
    assigneeLoad,
    summary: {
      overdueCount: overdueTodos.length,
      stalledCount: stalledTopics.length,
      totalPending: pendingTodos.length,
    },
  });
});

export default router;
