import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sparkle, ListChecks, FloppyDisk, Plus, Trash, Circle, CheckCircle, Clock, UploadSimple, FileText, Copy, TreeStructure, Link as LinkIcon } from '@phosphor-icons/react';
import { api, type MeetingDetail as MeetingDetailType, type Todo, type Decision, type DecisionWithMeeting, type Meeting, type MeetingRelation } from '../lib/api';
import { formatDateTime, formatDate, getStatusLabel, getPriorityLabel, cn } from '../lib/utils';

type TabId = 'notes' | 'todos' | 'decisions' | 'related';

const NOTE_TEMPLATES = [
  { name: '标准纪要', content: `## 会议主题\n\n\n## 讨论要点\n1. \n2. \n3. \n\n## 决议事项\n- \n\n## 待办事项\n- [ ] \n` },
  { name: '周会模板', content: `## 上周回顾\n\n### 已完成\n- \n\n### 未完成\n- \n\n## 本周计划\n1. \n2. \n\n## 问题与风险\n- \n` },
  { name: '头脑风暴', content: `## 主题\n\n\n## 提出的想法\n1. \n2. \n3. \n\n## 筛选结果\n- \n\n## 下一步\n- [ ] \n` },
  { name: '项目评审', content: `## 项目名称\n\n\n## 当前进度\n- \n\n## 风险与阻塞\n- \n\n## 决策事项\n- \n` },
];

export default function MeetingDetail() {
  const { id } = useParams<{ id: string }>();
  const [meeting, setMeeting] = useState<MeetingDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>('notes');

  // Notes state
  const [rawContent, setRawContent] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [noteId, setNoteId] = useState<number | null>(null);
  const [summarizing, setSummarizing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');

  // Decisions state
  const [meetingDecisions, setMeetingDecisions] = useState<DecisionWithMeeting[]>([]);
  const [extractingDecisions, setExtractingDecisions] = useState(false);

  // Todos state
  const [extractingTodos, setExtractingTodos] = useState(false);
  const [showTodoForm, setShowTodoForm] = useState(false);
  const [todoForm, setTodoForm] = useState({ content: '', assignee: '', dueDate: '', priority: 'medium' as const });

  // Relations state
  const [relatedMeetings, setRelatedMeetings] = useState<Meeting[]>([]);
  const [relations, setRelations] = useState<MeetingRelation[]>([]);

  const meetingId = Number(id);

  const load = useCallback(async () => {
    const [data, decisionsData, relData] = await Promise.all([
      api.meetings.get(meetingId),
      api.decisions.list(),
      api.relations.forMeeting(meetingId),
    ]);
    setMeeting(data);
    setMeetingDecisions(decisionsData.all.filter(d => d.decision.meetingId === meetingId));
    setRelatedMeetings(relData.relatedMeetings);
    setRelations(relData.relations);
    if (data.notes.length > 0) {
      setRawContent(data.notes[0].rawContent);
      setAiSummary(data.notes[0].aiSummary);
      setNoteId(data.notes[0].id);
    }
    setLoading(false);
  }, [meetingId]);

  useEffect(() => { load(); }, [load]);

  // Auto-save
  const [autoTimer, setAutoTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const saveNote = useCallback(async (content: string, summary?: string) => {
    setSaving(true);
    try {
      if (noteId) {
        const u: Record<string, unknown> = { rawContent: content };
        if (summary !== undefined) u.aiSummary = summary;
        await api.notes.update(noteId, u as { rawContent: string });
      } else {
        const n = await api.notes.create({ meetingId, rawContent: content });
        setNoteId(n.id);
      }
      setLastSaved(new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } finally { setSaving(false); }
  }, [noteId, meetingId]);

  const handleContentChange = (v: string) => {
    setRawContent(v);
    if (autoTimer) clearTimeout(autoTimer);
    setAutoTimer(setTimeout(() => saveNote(v), 2000));
  };

  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuccess, setAiSuccess] = useState<string | null>(null);

  const showAiMsg = (msg: string, isError: boolean) => {
    if (isError) { setAiError(msg); setAiSuccess(null); }
    else { setAiSuccess(msg); setAiError(null); }
    setTimeout(() => { setAiError(null); setAiSuccess(null); }, 5000);
  };

  const checkAiReady = (): boolean => {
    if (!rawContent.trim()) {
      showAiMsg('请先输入或导入转录文本', true);
      return false;
    }
    return true;
  };

  const handleAiError = (e: unknown, fallback: string) => {
    const msg = e instanceof Error ? e.message : fallback;
    if (msg.includes('401') || msg.includes('API') || msg.includes('key') || msg.includes('Unauthorized') || msg.includes('fetch')) {
      showAiMsg('AI 服务未配置或连接失败，请先在「设置」中填写 API Key', true);
    } else {
      showAiMsg(msg, true);
    }
  };

  const handleSummarize = async () => {
    if (!checkAiReady()) return;
    setSummarizing(true);
    setAiError(null);
    try {
      const { summary } = await api.ai.summarize(rawContent);
      setAiSummary(summary);
      await saveNote(rawContent, summary);
      showAiMsg('摘要生成成功', false);
    } catch (e: unknown) { handleAiError(e, 'AI 摘要失败'); }
    finally { setSummarizing(false); }
  };

  const handleExtractTodos = async () => {
    if (!checkAiReady()) return;
    setExtractingTodos(true);
    setAiError(null);
    try {
      const { todos: items } = await api.ai.extractTodos(rawContent);
      for (const item of items) await api.todos.create({ ...item, meetingId, noteId });
      await load();
      showAiMsg(`成功提取 ${items.length} 条待办`, false);
      setTab('todos');
    } catch (e: unknown) { handleAiError(e, '提取待办失败'); }
    finally { setExtractingTodos(false); }
  };

  const handleExtractDecisions = async () => {
    if (!checkAiReady()) return;
    setExtractingDecisions(true);
    setAiError(null);
    try {
      const { decisions: items } = await api.ai.extractDecisions(rawContent);
      for (const item of items) await api.decisions.create({ ...item, meetingId });
      await load();
      showAiMsg(`成功提取 ${items.length} 条决策`, false);
      setTab('decisions');
    } catch (e: unknown) { handleAiError(e, '提取决策失败'); }
    finally { setExtractingDecisions(false); }
  };

  const handleTemplate = (t: typeof NOTE_TEMPLATES[0]) => {
    const v = rawContent ? rawContent + '\n\n' + t.content : t.content;
    setRawContent(v);
    setShowTemplates(false);
    saveNote(v);
  };

  const handleImport = async (process: boolean) => {
    if (!importText.trim()) return;
    const v = rawContent ? rawContent + '\n\n---\n\n' + importText : importText;
    setRawContent(v);
    setImportText('');
    setShowImport(false);
    await saveNote(v);
    if (process) {
      setSummarizing(true);
      setExtractingTodos(true);
      setExtractingDecisions(true);
      try {
        const [{ summary }, { todos: ti }, { decisions: di }] = await Promise.all([
          api.ai.summarize(v), api.ai.extractTodos(v), api.ai.extractDecisions(v),
        ]);
        setAiSummary(summary);
        if (noteId) await api.notes.update(noteId, { aiSummary: summary });
        for (const item of ti) await api.todos.create({ ...item, meetingId, noteId });
        for (const item of di) await api.decisions.create({ ...item, meetingId });
        await load();
      } catch (e: unknown) { handleAiError(e, 'AI 处理失败'); }
      finally { setSummarizing(false); setExtractingTodos(false); setExtractingDecisions(false); }
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => setImportText(ev.target?.result as string);
    r.readAsText(f);
  };

  const handleStatusChange = async (s: string) => {
    await api.meetings.update(meetingId, { status: s } as Partial<MeetingDetailType>);
    await load();
  };

  const toggleTodo = async (t: Todo) => {
    const next = t.status === 'done' ? 'pending' : t.status === 'pending' ? 'in_progress' : 'done';
    await api.todos.update(t.id, { status: next });
    await load();
  };

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.todos.create({ ...todoForm, meetingId, dueDate: todoForm.dueDate || null });
    setTodoForm({ content: '', assignee: '', dueDate: '', priority: 'medium' });
    setShowTodoForm(false);
    await load();
  };

  if (loading || !meeting) return <div className="text-ink-muted py-20 text-center text-sm">加载中…</div>;

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: 'notes', label: '转录文本' },
    { id: 'todos', label: '待办', count: meeting.todos.length },
    { id: 'decisions', label: '决策', count: meetingDecisions.length },
    { id: 'related', label: '关联', count: relatedMeetings.length },
  ];

  return (
    <div className="space-y-6 fade-in">
      <Link to="/meetings" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors font-medium">
        <ArrowLeft size={14} weight="bold" /> 返回
      </Link>

      {/* Header */}
      <header className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">{meeting.title}</h2>
          <p className="text-sm text-ink-muted mt-1">
            {formatDateTime(meeting.datetime)}
            {meeting.participants && <span> · {meeting.participants}</span>}
          </p>
        </div>
        <select
          value={meeting.status}
          onChange={e => handleStatusChange(e.target.value)}
          className={cn(
            'text-xs px-2 py-1 rounded border border-border focus:outline-none',
            meeting.status === 'ongoing' ? 'text-success' :
            meeting.status === 'finished' ? 'text-ink-muted' : 'text-accent'
          )}
        >
          <option value="upcoming">未开始</option>
          <option value="ongoing">进行中</option>
          <option value="finished">已结束</option>
        </select>
      </header>

      {meeting.agenda && (
        <div className="text-sm text-ink-secondary whitespace-pre-wrap border-l-2 border-border pl-4 py-1">
          {meeting.agenda}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-0 border-b border-border">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'px-4 py-2.5 text-sm transition-colors relative',
              tab === t.id ? 'text-accent font-medium' : 'text-ink-muted hover:text-ink'
            )}
          >
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span className="ml-1.5 text-[10px] text-ink-muted">({t.count})</span>
            )}
            {tab === t.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'notes' && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button onClick={() => setShowTemplates(!showTemplates)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 border border-border rounded-md hover:bg-surface-hover"><FileText size={14} weight="duotone" /> 模板</button>
            <button onClick={() => setShowImport(!showImport)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 border border-border rounded-md hover:bg-surface-hover"><UploadSimple size={14} weight="duotone" /> 导入</button>
            <div className="flex-1" />
            {lastSaved && <span className="text-[11px] text-ink-muted">已保存 {lastSaved}</span>}
            <button onClick={() => saveNote(rawContent, aiSummary)} disabled={saving} className="flex items-center gap-1.5 text-xs px-3 py-1.5 border border-border rounded-md hover:bg-surface-hover disabled:opacity-50"><FloppyDisk size={14} weight="duotone" /> 保存</button>
            <button onClick={handleSummarize} disabled={summarizing || !rawContent.trim()} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-accent text-white rounded-lg hover:bg-accent-hover disabled:opacity-50 btn-pop cursor-pointer"><Sparkle size={14} weight="fill" /> {summarizing ? '生成中…' : 'AI 摘要'}</button>
            <button onClick={handleExtractTodos} disabled={extractingTodos || !rawContent.trim()} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-accent text-white rounded-lg hover:bg-accent-hover disabled:opacity-50 btn-pop cursor-pointer"><ListChecks size={14} weight="bold" /> {extractingTodos ? '提取中…' : '提取待办'}</button>
            <button onClick={handleExtractDecisions} disabled={extractingDecisions || !rawContent.trim()} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-accent text-white rounded-lg hover:bg-accent-hover disabled:opacity-50 btn-pop cursor-pointer"><TreeStructure size={14} weight="bold" /> {extractingDecisions ? '提取中…' : '提取决策'}</button>
          </div>

          {aiError && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-danger/10 border border-danger/20 text-sm text-danger">
              <span>⚠</span>
              <span>{aiError}</span>
              {aiError.includes('设置') && (
                <Link to="/settings" className="ml-auto text-xs underline hover:no-underline">前往设置</Link>
              )}
            </div>
          )}
          {aiSuccess && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-success/10 border border-success/20 text-sm text-success">
              <span>✓</span>
              <span>{aiSuccess}</span>
            </div>
          )}
          {(summarizing || extractingTodos || extractingDecisions) && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent-light border border-accent/20 text-sm text-accent">
              <span className="animate-spin">⟳</span>
              <span>
                {summarizing && '正在生成 AI 摘要…'}
                {extractingTodos && '正在提取待办事项…'}
                {extractingDecisions && '正在提取决策…'}
                {' '}请稍候，通常需要 5-15 秒
              </span>
            </div>
          )}

          {showTemplates && (
            <div className="grid grid-cols-4 gap-2 p-3 border border-border rounded-lg bg-surface-card">
              {NOTE_TEMPLATES.map(t => (
                <button key={t.name} onClick={() => handleTemplate(t)} className="text-left px-3 py-2 border border-border rounded-md hover:bg-surface-hover">
                  <p className="text-sm font-medium">{t.name}</p>
                </button>
              ))}
            </div>
          )}

          {showImport && (
            <div className="border border-border rounded-lg p-4 bg-surface-card space-y-3">
              <textarea value={importText} onChange={e => setImportText(e.target.value)} rows={5} className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent resize-y font-mono" placeholder="粘贴会议记录文本…" />
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs px-3 py-1.5 border border-border rounded-md hover:bg-surface-hover cursor-pointer">
                  <UploadSimple size={14} weight="duotone" /> 上传文件
                  <input type="file" accept=".txt,.md" onChange={handleFileImport} className="hidden" />
                </label>
                <div className="flex-1" />
                <button onClick={() => handleImport(false)} disabled={!importText.trim()} className="text-xs px-3 py-1.5 border border-border rounded-md hover:bg-surface-hover disabled:opacity-50">仅导入</button>
                <button onClick={() => handleImport(true)} disabled={!importText.trim()} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-accent text-white rounded-md hover:bg-accent-hover disabled:opacity-50"><Sparkle size={14} weight="fill" /> 导入并 AI 处理</button>
              </div>
            </div>
          )}

          <textarea
            value={rawContent}
            onChange={e => handleContentChange(e.target.value)}
            rows={16}
            className="w-full border border-border rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent resize-y font-mono leading-relaxed"
            placeholder="输入会议记录…（2 秒自动保存）"
          />

          {aiSummary && (
            <div className="border border-accent/20 rounded-lg p-4 bg-accent-light/50">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-medium text-accent flex items-center gap-1.5"><Sparkle size={14} weight="fill" /> AI 摘要</h4>
                <button onClick={() => navigator.clipboard.writeText(aiSummary)} className="text-xs text-ink-muted hover:text-ink flex items-center gap-1.5"><Copy size={14} weight="duotone" /> 复制</button>
              </div>
              <div className="text-sm whitespace-pre-wrap leading-relaxed">{aiSummary}</div>
            </div>
          )}
        </div>
      )}

      {tab === 'todos' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-muted">
              {meeting.todos.filter(t => t.status === 'done').length}/{meeting.todos.length} 已完成
            </p>
            <button onClick={() => setShowTodoForm(!showTodoForm)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 border border-border rounded-md hover:bg-surface-hover"><Plus size={14} weight="bold" /> 添加</button>
          </div>

          {showTodoForm && (
            <form onSubmit={addTodo} className="border border-border rounded-lg p-4 bg-surface-card space-y-3">
              <input required value={todoForm.content} onChange={e => setTodoForm({ ...todoForm, content: e.target.value })} className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent" placeholder="待办内容" />
              <div className="grid grid-cols-3 gap-3">
                <input value={todoForm.assignee} onChange={e => setTodoForm({ ...todoForm, assignee: e.target.value })} className="border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent" placeholder="负责人" />
                <input type="date" value={todoForm.dueDate} onChange={e => setTodoForm({ ...todoForm, dueDate: e.target.value })} className="border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent" />
                <select value={todoForm.priority} onChange={e => setTodoForm({ ...todoForm, priority: e.target.value as 'low' | 'medium' | 'high' })} className="border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent">
                  <option value="low">低</option><option value="medium">中</option><option value="high">高</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-3 py-1.5 bg-accent text-white text-sm rounded-md hover:bg-accent-hover">添加</button>
                <button type="button" onClick={() => setShowTodoForm(false)} className="px-3 py-1.5 text-sm text-ink-muted">取消</button>
              </div>
            </form>
          )}

          {meeting.todos.length === 0 ? (
            <div className="border border-border rounded-lg py-10 text-center text-sm text-ink-muted">
              暂无待办 · 在纪要中点击「提取待办」自动生成
            </div>
          ) : (
            <div className="space-y-1">
              {meeting.todos.map(t => (
                <div key={t.id} className="flex items-center gap-3 px-4 py-2.5 border border-border rounded-lg bg-surface-card card-hover group">
                  <button onClick={() => toggleTodo(t)} className="shrink-0">
                    {t.status === 'done' ? <CheckCircle size={18} weight="fill" className="text-success" /> : t.status === 'in_progress' ? <Clock size={18} weight="duotone" className="text-warning" /> : <Circle size={18} weight="bold" className="text-ink-muted/50" />}
                  </button>
                  <span className={cn('text-sm flex-1', t.status === 'done' && 'line-through text-ink-muted')}>{t.content}</span>
                  {t.assignee && <span className="text-xs text-ink-muted">{t.assignee}</span>}
                  {t.dueDate && <span className="text-xs text-ink-muted font-mono">{t.dueDate}</span>}
                  <span className={cn('text-[11px] px-1.5 py-0.5 rounded font-mono', t.priority === 'high' ? 'bg-danger/10 text-danger' : t.priority === 'medium' ? 'bg-warning/10 text-warning' : 'bg-ink-muted/10 text-ink-muted')}>{getPriorityLabel(t.priority)}</span>
                  <button onClick={() => { api.todos.delete(t.id).then(load); }} className="opacity-0 group-hover:opacity-100 text-ink-muted hover:text-danger"><Trash size={16} weight="duotone" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'decisions' && (
        <div className="space-y-3">
          {meetingDecisions.length === 0 ? (
            <div className="border border-border rounded-lg py-10 text-center text-sm text-ink-muted">
              暂无决策记录 · 在纪要中点击「提取决策」自动生成
            </div>
          ) : (
            <div className="space-y-2">
              {meetingDecisions.map(d => (
                  <div key={d.decision.id} className="flex items-start gap-3 px-4 py-3 border border-border rounded-lg bg-surface-card card-hover group">
                  <TreeStructure size={18} weight="duotone" className={cn(
                    'shrink-0 mt-0.5',
                    d.decision.status === 'decided' ? 'text-success' :
                    d.decision.status === 'discussed' ? 'text-warning' : 'text-ink-muted'
                  )} />
                  <div className="flex-1">
                    <p className="text-sm">{d.decision.content}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Link to={`/decisions?topic=${encodeURIComponent(d.decision.topic)}`} className="text-xs text-accent hover:underline">
                        {d.decision.topic}
                      </Link>
                      <DecisionBadge status={d.decision.status} />
                    </div>
                  </div>
                  <button onClick={() => { api.decisions.delete(d.decision.id).then(load); }} className="opacity-0 group-hover:opacity-100 text-ink-muted hover:text-danger"><Trash size={16} weight="duotone" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'related' && (
        <div className="space-y-3">
          {relatedMeetings.length === 0 ? (
            <div className="border border-border rounded-lg py-10 text-center text-sm text-ink-muted">
              暂无关联会议
            </div>
          ) : (
            <div className="space-y-2">
              {relatedMeetings.map(m => {
                const rel = relations.find(r =>
                  (r.meetingId === meetingId && r.relatedMeetingId === m.id) ||
                  (r.relatedMeetingId === meetingId && r.meetingId === m.id)
                );
                const typeLabel = rel?.relationType === 'follow_up' ? '后续会议' : rel?.relationType === 'same_topic' ? '相同议题' : '引用';
                return (
                  <Link
                    key={m.id}
                    to={`/meetings/${m.id}`}
                    className="flex items-center gap-3 px-4 py-3 border border-border rounded-lg bg-surface-card card-hover"
                  >
                    <LinkIcon size={18} weight="bold" className="text-accent shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{m.title}</p>
                      <p className="text-xs text-ink-muted mt-0.5">{formatDate(m.datetime)}</p>
                    </div>
                    <span className="text-[11px] px-1.5 py-0.5 bg-accent-light text-accent rounded">{typeLabel}</span>
                    {rel?.confidence && <span className="text-[10px] text-ink-muted font-mono">{rel.confidence}%</span>}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function DecisionBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    proposed: { label: '提出', cls: 'bg-ink-muted/10 text-ink-muted' },
    discussed: { label: '讨论中', cls: 'bg-warning/10 text-warning' },
    decided: { label: '已决定', cls: 'bg-success/10 text-success' },
    revised: { label: '已修改', cls: 'bg-accent-light text-accent' },
  };
  const { label, cls } = map[status] || map.proposed;
  return <span className={cn('text-[10px] px-1.5 py-0.5 rounded', cls)}>{label}</span>;
}
