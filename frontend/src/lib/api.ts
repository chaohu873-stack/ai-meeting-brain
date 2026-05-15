const BASE = '/api';

async function request<T>(url: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (res.status === 204) return undefined as T;
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `请求失败 (${res.status})`);
  }
  return res.json();
}

export interface Meeting {
  id: number;
  title: string;
  datetime: string;
  status: 'upcoming' | 'ongoing' | 'finished';
  agenda: string;
  participants: string;
  checklist: string;
  createdAt: string;
}

export interface MeetingDetail extends Meeting {
  notes: Note[];
  todos: Todo[];
}

export interface Note {
  id: number;
  meetingId: number;
  rawContent: string;
  aiSummary: string;
  createdAt: string;
}

export interface Todo {
  id: number;
  meetingId: number | null;
  noteId: number | null;
  content: string;
  assignee: string;
  dueDate: string | null;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'done';
  createdAt: string;
}

export interface Decision {
  id: number;
  meetingId: number;
  content: string;
  topic: string;
  status: 'proposed' | 'discussed' | 'decided' | 'revised';
  relatedDecisionId: number | null;
  createdAt: string;
}

export interface DecisionWithMeeting {
  decision: Decision;
  meetingTitle: string | null;
  meetingDatetime: string | null;
}

export interface RiskData {
  overdueTodos: Array<{ todo: Todo; meetingTitle: string | null }>;
  stalledTopics: Array<{ topic: string; discussionCount: number; latestStatus: string }>;
  assigneeLoad: Record<string, number>;
  summary: { overdueCount: number; stalledCount: number; totalPending: number };
}

export interface MeetingRelation {
  id: number;
  meetingId: number;
  relatedMeetingId: number;
  relationType: 'follow_up' | 'same_topic' | 'reference';
  confidence: number;
  createdAt: string;
}

export const api = {
  meetings: {
    list: () => request<Meeting[]>('/meetings'),
    get: (id: number) => request<MeetingDetail>(`/meetings/${id}`),
    create: (data: Partial<Meeting>) => request<Meeting>('/meetings', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Meeting>) => request<Meeting>(`/meetings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/meetings/${id}`, { method: 'DELETE' }),
  },
  notes: {
    list: (meetingId: number) => request<Note[]>(`/notes/meeting/${meetingId}`),
    create: (data: { meetingId: number; rawContent: string }) => request<Note>('/notes', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Note>) => request<Note>(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/notes/${id}`, { method: 'DELETE' }),
  },
  todos: {
    list: () => request<Todo[]>('/todos'),
    create: (data: Partial<Todo>) => request<Todo>('/todos', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Todo>) => request<Todo>(`/todos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/todos/${id}`, { method: 'DELETE' }),
  },
  decisions: {
    list: () => request<{ all: DecisionWithMeeting[]; byTopic: Record<string, DecisionWithMeeting[]> }>('/decisions'),
    timeline: (topic: string) => request<DecisionWithMeeting[]>(`/decisions/timeline/${encodeURIComponent(topic)}`),
    create: (data: Partial<Decision>) => request<Decision>('/decisions', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Decision>) => request<Decision>(`/decisions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<void>(`/decisions/${id}`, { method: 'DELETE' }),
  },
  relations: {
    forMeeting: (meetingId: number) => request<{ relations: MeetingRelation[]; relatedMeetings: Meeting[] }>(`/relations/meeting/${meetingId}`),
    create: (data: Partial<MeetingRelation>) => request<MeetingRelation>('/relations', { method: 'POST', body: JSON.stringify(data) }),
  },
  search: (q: string) => request<{ meetings: Meeting[]; notes: Note[]; todos: Todo[] }>(`/search?q=${encodeURIComponent(q)}`),
  settings: {
    get: () => request<Record<string, string>>('/settings'),
    set: (key: string, value: string) => request<{ key: string; value: string }>(`/settings/${key}`, { method: 'PUT', body: JSON.stringify({ value }) }),
  },
  ai: {
    summarize: (content: string) => request<{ summary: string }>('/ai/summarize', { method: 'POST', body: JSON.stringify({ content }) }),
    extractTodos: (content: string) => request<{ todos: Partial<Todo>[] }>('/ai/extract-todos', { method: 'POST', body: JSON.stringify({ content }) }),
    extractDecisions: (content: string) => request<{ decisions: Partial<Decision>[] }>('/ai/extract-decisions', { method: 'POST', body: JSON.stringify({ content }) }),
    risks: () => request<RiskData>('/ai/risks'),
  },
};
