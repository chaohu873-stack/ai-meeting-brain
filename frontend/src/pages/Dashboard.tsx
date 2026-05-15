import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Warning, Clock, CalendarBlank, TreeStructure, Circle, CheckCircle } from '@phosphor-icons/react';
import { api, type Meeting, type Todo, type RiskData, type DecisionWithMeeting } from '../lib/api';
import { formatTime, formatDate, isToday, getStatusLabel, cn } from '../lib/utils';

export default function Dashboard() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [risks, setRisks] = useState<RiskData | null>(null);
  const [recentDecisions, setRecentDecisions] = useState<DecisionWithMeeting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.meetings.list(),
      api.todos.list(),
      api.ai.risks(),
      api.decisions.list(),
    ])
      .then(([m, t, r, d]) => {
        setMeetings(m);
        setTodos(t);
        setRisks(r);
        setRecentDecisions(d.all.slice(0, 6));
      })
      .finally(() => setLoading(false));
  }, []);

  const todayMeetings = meetings.filter(m => isToday(m.datetime));
  const pendingTodos = todos.filter(t => t.status !== 'done');

  if (loading) {
    return <div className="text-ink-muted py-20 text-center text-sm">加载中…</div>;
  }

  const hasRisks = risks && (risks.summary.overdueCount > 0 || risks.summary.stalledCount > 0);

  return (
    <div className="space-y-8 fade-in">
      <header>
        <h2 className="font-display text-2xl font-semibold tracking-tight">仪表盘</h2>
        <p className="text-sm text-ink-muted mt-1">
          {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
        </p>
      </header>

      {/* 风险信号 */}
      {hasRisks && (
        <section className="space-y-2">
          {risks!.summary.overdueCount > 0 && (
            <div className="flex items-center gap-3 px-4 py-3 border border-warning/30 rounded-lg bg-warning/5">
              <Warning size={20} weight="duotone" className="text-warning shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium">
                  {risks!.summary.overdueCount} 项待办已超期
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  {risks!.overdueTodos.slice(0, 2).map(t => t.todo.content).join('、')}
                  {risks!.overdueTodos.length > 2 && ' 等'}
                </p>
              </div>
              <Link to="/todos" className="text-xs text-warning hover:underline shrink-0">查看</Link>
            </div>
          )}
          {risks!.stalledTopics.map(t => (
            <div key={t.topic} className="flex items-center gap-3 px-4 py-3 border border-accent/20 rounded-lg bg-accent-light/30">
              <Clock size={20} weight="duotone" className="text-accent shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium">
                  「{t.topic}」已讨论 {t.discussionCount} 次但尚未定论
                </p>
              </div>
              <Link to="/decisions" className="text-xs text-accent hover:underline shrink-0">追踪</Link>
            </div>
          ))}
        </section>
      )}

      {/* 数据概览 */}
      <div className="grid grid-cols-4 gap-3">
        <StatCard label="今日会议" value={todayMeetings.length} />
        <StatCard label="待办事项" value={pendingTodos.length} accentNumber />
        <StatCard label="全部会议" value={meetings.length} />
        <StatCard label="活跃议题" value={risks?.stalledTopics.length ?? 0} />
      </div>

      {/* 今日会议 */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-base font-medium">今日会议</h3>
          <Link to="/meetings" className="text-xs text-accent hover:text-accent-hover flex items-center gap-1 font-medium">
            全部 <ArrowRight size={12} weight="bold" />
          </Link>
        </div>
        {todayMeetings.length === 0 ? (
          <div className="border border-border rounded-lg py-10 text-center text-sm text-ink-muted">
            今天暂无会议安排
          </div>
        ) : (
          <div className="space-y-2">
            {todayMeetings.map(m => (
              <Link
                key={m.id}
                to={`/meetings/${m.id}`}
                className="block px-4 py-3 border border-border rounded-lg card-hover bg-surface-card"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md bg-accent-light flex items-center justify-center shrink-0">
                    <CalendarBlank size={20} weight="duotone" className="text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{m.title}</p>
                      <span className={cn(
                        'text-[11px] px-1.5 py-0.5 rounded shrink-0',
                        m.status === 'ongoing' ? 'bg-success/10 text-success' :
                        m.status === 'finished' ? 'bg-ink-muted/10 text-ink-muted' :
                        'bg-accent-light text-accent'
                      )}>
                        {getStatusLabel(m.status)}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {formatTime(m.datetime)} · {m.participants}
                    </p>
                  </div>
                </div>
                {m.agenda && (
                  <p className="text-xs text-ink-secondary mt-2 ml-12 line-clamp-1">{m.agenda.replace(/\n/g, ' · ')}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-2 gap-6">
        {/* 待办跟进 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-base font-medium">待办跟进</h3>
            <Link to="/todos" className="text-xs text-accent hover:text-accent-hover flex items-center gap-1 font-medium">
              全部 <ArrowRight size={12} weight="bold" />
            </Link>
          </div>
          {pendingTodos.length === 0 ? (
            <div className="border border-border rounded-lg py-8 text-center text-sm text-ink-muted">
              暂无待办
            </div>
          ) : (
            <div className="space-y-1">
              {pendingTodos.slice(0, 6).map(t => (
                <div key={t.id} className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-surface-hover transition-colors">
                  {t.status === 'in_progress' ? (
                    <Clock size={16} weight="duotone" className="text-warning shrink-0" />
                  ) : (
                    <Circle size={16} weight="bold" className="text-ink-muted/50 shrink-0" />
                  )}
                  <span className="text-sm flex-1 truncate">{t.content}</span>
                  {t.assignee && <span className="text-[11px] text-ink-muted shrink-0">{t.assignee}</span>}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 最近决策 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-base font-medium">决策动态</h3>
            <Link to="/decisions" className="text-xs text-accent hover:text-accent-hover flex items-center gap-1 font-medium">
              全部 <ArrowRight size={12} weight="bold" />
            </Link>
          </div>
          {recentDecisions.length === 0 ? (
            <div className="border border-border rounded-lg py-8 text-center text-sm text-ink-muted">
              暂无决策记录
            </div>
          ) : (
            <div className="space-y-1">
              {recentDecisions.map(r => (
                <div key={r.decision.id} className="flex items-start gap-2.5 px-3 py-2 rounded-md hover:bg-surface-hover transition-colors">
                  <TreeStructure size={16} weight="duotone" className={cn(
                    'shrink-0 mt-0.5',
                    r.decision.status === 'decided' ? 'text-success' :
                    r.decision.status === 'discussed' ? 'text-warning' : 'text-ink-muted'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{r.decision.content}</p>
                    <p className="text-[11px] text-ink-muted mt-0.5">
                      {r.decision.topic} · {r.meetingTitle && formatDate(r.meetingDatetime!)}
                    </p>
                  </div>
                  <DecisionBadge status={r.decision.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value, accentNumber }: { label: string; value: number; accentNumber?: boolean }) {
  return (
    <div className="border border-border rounded-lg px-4 py-3 bg-surface-card card-hover cursor-default">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className={cn('font-display text-xl font-semibold mt-0.5', accentNumber && 'text-accent')}>
        {value}
      </p>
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
  return <span className={cn('text-[10px] px-1.5 py-0.5 rounded shrink-0', cls)}>{label}</span>;
}
