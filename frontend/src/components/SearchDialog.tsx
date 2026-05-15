import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagnifyingGlass, X, CalendarBlank, ListChecks, FileText } from '@phosphor-icons/react';
import { api, type Meeting, type Note, type Todo } from '../lib/api';
import { formatDateTime } from '../lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
}

type Result =
  | { type: 'meeting'; data: Meeting }
  | { type: 'note'; data: Note }
  | { type: 'todo'; data: Todo };

export default function SearchDialog({ open, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQuery('');
      setResults([]);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { meetings, notes, todos } = await api.search(query);
        const matched: Result[] = [
          ...meetings.map(d => ({ type: 'meeting' as const, data: d })),
          ...notes.map(d => ({ type: 'note' as const, data: d })),
          ...todos.map(d => ({ type: 'todo' as const, data: d })),
        ];
        setResults(matched.slice(0, 20));
      } catch {
        setResults([]);
      }
      setLoading(false);
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (r: Result) => {
    onClose();
    if (r.type === 'meeting') navigate(`/meetings/${r.data.id}`);
    else if (r.type === 'note') navigate(`/meetings/${(r.data as Note).meetingId}`);
    else if (r.type === 'todo' && (r.data as Todo).meetingId) navigate(`/meetings/${(r.data as Todo).meetingId}`);
    else navigate('/todos');
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const typeLabel = (t: string) => t === 'meeting' ? '会议' : t === 'note' ? '纪要' : '待办';
  const TypeIcon = (t: string) => t === 'meeting' ? CalendarBlank : t === 'note' ? FileText : ListChecks;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]" onClick={onClose}>
      <div className="fixed inset-0 bg-ink/20" />
      <div
        className="relative w-full max-w-lg bg-surface-card border border-border rounded-xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 border-b border-border">
          <MagnifyingGlass size={18} weight="bold" className="text-ink-muted shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 py-3.5 text-sm bg-transparent focus:outline-none"
            placeholder="搜索会议、纪要、待办…"
          />
          <button onClick={onClose} className="text-ink-muted hover:text-ink">
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="max-h-[50vh] overflow-y-auto">
          {loading && <div className="px-4 py-6 text-sm text-ink-muted text-center">搜索中…</div>}
          {!loading && query && results.length === 0 && (
            <div className="px-4 py-6 text-sm text-ink-muted text-center">未找到匹配结果</div>
          )}
          {results.map((r, i) => {
            const Icon = TypeIcon(r.type);
            return (
              <button
                key={`${r.type}-${i}`}
                onClick={() => handleSelect(r)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-surface-hover transition-colors border-b border-border/50 last:border-b-0 cursor-pointer"
              >
                <Icon size={16} weight="duotone" className={r.type === 'meeting' ? 'text-accent' : r.type === 'note' ? 'text-warning' : 'text-success'} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">
                    {r.type === 'meeting' ? (r.data as Meeting).title :
                     r.type === 'note' ? (r.data as Note).rawContent.slice(0, 80) :
                     (r.data as Todo).content}
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {r.type === 'meeting' ? formatDateTime((r.data as Meeting).datetime) :
                     r.type === 'note' ? '会议纪要' :
                     `负责人：${(r.data as Todo).assignee || '未分配'}`}
                  </p>
                </div>
                <span className="text-[10px] text-ink-muted uppercase tracking-wider shrink-0">
                  {typeLabel(r.type)}
                </span>
              </button>
            );
          })}
        </div>

        {!query && (
          <div className="px-4 py-4 text-xs text-ink-muted text-center">
            输入关键词搜索会议、纪要和待办 · <kbd className="px-1.5 py-0.5 bg-surface rounded border border-border text-[10px] font-mono">⌘K</kbd>
          </div>
        )}
      </div>
    </div>
  );
}
