import { useEffect, useState } from 'react';
import { Circle, CheckCircle, Clock, Trash } from '@phosphor-icons/react';
import { api, type Todo } from '../lib/api';
import { getStatusLabel, getPriorityLabel, cn } from '../lib/utils';

type FilterStatus = 'all' | 'pending' | 'in_progress' | 'done';
type SortMode = 'time' | 'priority';

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [sort, setSort] = useState<SortMode>('time');

  const load = () => {
    api.todos.list().then(setTodos).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleToggle = async (t: Todo) => {
    const next = t.status === 'done' ? 'pending' : t.status === 'pending' ? 'in_progress' : 'done';
    await api.todos.update(t.id, { status: next });
    load();
  };

  const handleDelete = async (id: number) => {
    await api.todos.delete(id);
    load();
  };

  const priorityWeight = { high: 0, medium: 1, low: 2 } as const;

  const sortTodos = (list: Todo[]) => {
    const undone = list.filter(t => t.status !== 'done').sort((a, b) => {
      if (sort === 'priority') {
        const pa = priorityWeight[a.priority] ?? 1;
        const pb = priorityWeight[b.priority] ?? 1;
        if (pa !== pb) return pa - pb;
      }
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    });
    const done = list.filter(t => t.status === 'done');
    return [...undone, ...done];
  };

  const filtered = sortTodos(filter === 'all' ? todos : todos.filter(t => t.status === filter));

  if (loading) return <div className="text-ink-muted py-20 text-center text-sm">加载中…</div>;

  const counts = {
    all: todos.length,
    pending: todos.filter(t => t.status === 'pending').length,
    in_progress: todos.filter(t => t.status === 'in_progress').length,
    done: todos.filter(t => t.status === 'done').length,
  };

  return (
    <div className="space-y-6 fade-in">
      <h2 className="font-display text-2xl font-semibold tracking-tight">待办事项</h2>

      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {(['all', 'pending', 'in_progress', 'done'] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn(
                'px-3 py-1.5 text-xs rounded-md transition-colors',
                filter === s ? 'bg-accent text-white' : 'text-ink-muted hover:bg-surface-hover'
              )}
            >
              {s === 'all' ? '全部' : getStatusLabel(s)} ({counts[s]})
            </button>
          ))}
        </div>
        <div className="flex border border-border rounded-md overflow-hidden text-xs">
          <button onClick={() => setSort('time')} className={cn('px-3 py-1.5 transition-colors', sort === 'time' ? 'bg-accent text-white' : 'hover:bg-surface-hover text-ink-muted')}>按时间</button>
          <button onClick={() => setSort('priority')} className={cn('px-3 py-1.5 transition-colors', sort === 'priority' ? 'bg-accent text-white' : 'hover:bg-surface-hover text-ink-muted')}>按优先级</button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-border rounded-lg py-16 text-center text-sm text-ink-muted">
          暂无{filter === 'all' ? '' : getStatusLabel(filter)}待办事项
        </div>
      ) : (
        <div className="space-y-1.5">
          {filtered.map(t => (
            <div key={t.id} className="flex items-center gap-3 px-4 py-3 border border-border rounded-lg bg-surface-card card-hover group">
              <button onClick={() => handleToggle(t)} className="shrink-0">
                {t.status === 'done' ? (
                  <CheckCircle size={20} weight="fill" className="text-success" />
                ) : t.status === 'in_progress' ? (
                  <Clock size={20} weight="duotone" className="text-warning" />
                ) : (
                  <Circle size={20} weight="bold" className="text-ink-muted/50" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p className={cn('text-sm', t.status === 'done' && 'line-through text-ink-muted')}>
                  {t.content}
                </p>
                <div className="flex items-center gap-3 mt-0.5">
                  {t.assignee && <span className="text-xs text-ink-muted">{t.assignee}</span>}
                  {t.dueDate && <span className="text-xs text-ink-muted font-mono">{t.dueDate}</span>}
                </div>
              </div>
              <span className={cn(
                'text-[11px] px-1.5 py-0.5 rounded font-mono',
                t.priority === 'high' ? 'bg-danger/10 text-danger' :
                t.priority === 'medium' ? 'bg-warning/10 text-warning' :
                'bg-ink-muted/10 text-ink-muted'
              )}>
                {getPriorityLabel(t.priority)}
              </span>
              <button onClick={() => handleDelete(t.id)} className="opacity-0 group-hover:opacity-100 text-ink-muted hover:text-danger transition-all">
                <Trash size={18} weight="duotone" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
