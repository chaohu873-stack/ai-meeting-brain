import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TreeStructure, CaretRight, ArrowLeft } from '@phosphor-icons/react';
import { api, type DecisionWithMeeting } from '../lib/api';
import { formatDate, cn } from '../lib/utils';

export default function Decisions() {
  const [searchParams] = useSearchParams();
  const focusTopic = searchParams.get('topic');

  const [byTopic, setByTopic] = useState<Record<string, DecisionWithMeeting[]>>({});
  const [loading, setLoading] = useState(true);
  const [expandedTopic, setExpandedTopic] = useState<string | null>(focusTopic);

  useEffect(() => {
    api.decisions.list().then(d => {
      setByTopic(d.byTopic);
      if (focusTopic) setExpandedTopic(focusTopic);
    }).finally(() => setLoading(false));
  }, [focusTopic]);

  if (loading) return <div className="text-ink-muted py-20 text-center text-sm">加载中…</div>;

  const topics = Object.entries(byTopic).sort((a, b) => {
    const latestA = new Date(a[1][0]?.decision.createdAt || 0).getTime();
    const latestB = new Date(b[1][0]?.decision.createdAt || 0).getTime();
    return latestB - latestA;
  });

  const getTopicStatus = (items: DecisionWithMeeting[]) => {
    if (items.some(d => d.decision.status === 'decided')) return 'decided';
    if (items.some(d => d.decision.status === 'discussed')) return 'discussed';
    return 'proposed';
  };

  return (
    <div className="space-y-6 fade-in">
      <div>
        <h2 className="font-display text-2xl font-semibold tracking-tight">决策追踪</h2>
        <p className="text-sm text-ink-muted mt-1">追踪每个议题在不同会议中的讨论进展和最终结论</p>
      </div>

      {topics.length === 0 ? (
        <div className="border border-border rounded-lg py-16 text-center text-sm text-ink-muted">
          暂无决策记录
        </div>
      ) : (
        <div className="space-y-3">
          {topics.map(([topic, items]) => {
            const status = getTopicStatus(items);
            const isExpanded = expandedTopic === topic;

            return (
              <div key={topic} className="border border-border rounded-lg bg-surface-card overflow-hidden card-hover">
                <button
                  onClick={() => setExpandedTopic(isExpanded ? null : topic)}
                  className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-surface-hover transition-colors"
                >
                  <TreeStructure size={20} weight="duotone" className={cn(
                    status === 'decided' ? 'text-success' :
                    status === 'discussed' ? 'text-warning' : 'text-ink-muted'
                  )} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{topic}</span>
                      <StatusBadge status={status} />
                    </div>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {items.length} 次讨论 · 跨 {new Set(items.map(d => d.meetingTitle)).size} 场会议
                    </p>
                  </div>
                  <CaretRight size={16} weight="bold" className={cn('text-ink-muted transition-transform', isExpanded && 'rotate-90')} />
                </button>

                {isExpanded && (
                  <div className="border-t border-border px-5 py-4">
                    <div className="relative pl-6">
                      {/* Timeline line */}
                      <div className="absolute left-[7px] top-2 bottom-2 w-px bg-border" />

                      <div className="space-y-4">
                        {[...items].reverse().map((d, i) => (
                          <div key={d.decision.id} className="relative">
                            {/* Timeline dot */}
                            <div className={cn(
                              'absolute -left-6 top-1 w-3.5 h-3.5 rounded-full border-2 bg-surface-card',
                              d.decision.status === 'decided' ? 'border-success' :
                              d.decision.status === 'discussed' ? 'border-warning' :
                              d.decision.status === 'revised' ? 'border-accent' : 'border-ink-muted/40'
                            )} />

                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <StatusBadge status={d.decision.status} />
                                <Link
                                  to={`/meetings/${d.decision.meetingId}`}
                                  className="text-xs text-accent hover:underline"
                                >
                                  {d.meetingTitle}
                                </Link>
                                <span className="text-[11px] text-ink-muted font-mono">
                                  {d.meetingDatetime && formatDate(d.meetingDatetime)}
                                </span>
                              </div>
                              <p className="text-sm leading-relaxed">{d.decision.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    proposed: { label: '提出', cls: 'bg-ink-muted/10 text-ink-muted' },
    discussed: { label: '讨论中', cls: 'bg-warning/10 text-warning' },
    decided: { label: '已决定', cls: 'bg-success/10 text-success' },
    revised: { label: '已修改', cls: 'bg-accent-light text-accent' },
  };
  const { label, cls } = map[status] || map.proposed;
  return <span className={cn('text-[10px] px-1.5 py-0.5 rounded font-medium', cls)}>{label}</span>;
}
