import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { api, type Meeting } from '../lib/api';
import { cn, formatTime, getStatusLabel } from '../lib/utils';

type ViewMode = 'month' | 'week';

export default function Calendar() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(new Date());
  const [view, setView] = useState<ViewMode>('month');

  useEffect(() => {
    api.meetings.list().then(setMeetings).finally(() => setLoading(false));
  }, []);

  const navigate = (dir: -1 | 1) => {
    const d = new Date(current);
    if (view === 'month') d.setMonth(d.getMonth() + dir);
    else d.setDate(d.getDate() + dir * 7);
    setCurrent(d);
  };

  const today = new Date();
  const todayStr = today.toDateString();

  const monthDays = useMemo(() => {
    const year = current.getFullYear();
    const month = current.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startOffset = (firstDay.getDay() + 6) % 7; // Monday start
    const days: Date[] = [];

    for (let i = -startOffset; i <= lastDay.getDate() + (6 - ((lastDay.getDay() + 6) % 7)) - 1; i++) {
      days.push(new Date(year, month, i + 1));
    }
    return days;
  }, [current, view]);

  const weekDays = useMemo(() => {
    const d = new Date(current);
    const dayOfWeek = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - dayOfWeek);
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      days.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return days;
  }, [current]);

  const meetingsByDate = useMemo(() => {
    const map: Record<string, Meeting[]> = {};
    for (const m of meetings) {
      const key = new Date(m.datetime).toDateString();
      (map[key] ??= []).push(m);
    }
    return map;
  }, [meetings]);

  const days = view === 'month' ? monthDays : weekDays;
  const isCurrentMonth = (d: Date) => d.getMonth() === current.getMonth();

  const headerLabel = view === 'month'
    ? current.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' })
    : `${days[0].toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })} – ${days[6].toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}`;

  if (loading) return <div className="text-ink-muted py-20 text-center text-sm">加载中…</div>;

  return (
    <div className="space-y-5 fade-in">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold tracking-tight">日历</h2>
        <div className="flex items-center gap-2">
          <div className="flex border border-border rounded-md overflow-hidden text-xs">
            <button onClick={() => setView('week')} className={cn('px-3 py-1.5 transition-colors', view === 'week' ? 'bg-accent text-white' : 'hover:bg-surface-hover')}>周</button>
            <button onClick={() => setView('month')} className={cn('px-3 py-1.5 transition-colors', view === 'month' ? 'bg-accent text-white' : 'hover:bg-surface-hover')}>月</button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="p-1.5 hover:bg-surface-hover rounded transition-colors">
          <CaretLeft size={18} weight="bold" className="text-ink-secondary" />
        </button>
        <h3 className="font-display text-base font-medium">{headerLabel}</h3>
        <button onClick={() => navigate(1)} className="p-1.5 hover:bg-surface-hover rounded transition-colors">
          <CaretRight size={18} weight="bold" className="text-ink-secondary" />
        </button>
      </div>

      <div className="border border-border rounded-lg overflow-hidden bg-surface-card">
        <div className="grid grid-cols-7 border-b border-border">
          {['一', '二', '三', '四', '五', '六', '日'].map(d => (
            <div key={d} className="text-xs text-ink-muted text-center py-2 font-medium">{d}</div>
          ))}
        </div>

        <div className={cn('grid grid-cols-7', view === 'week' ? 'min-h-[280px]' : '')}>
          {days.map((day, i) => {
            const key = day.toDateString();
            const dayMeetings = meetingsByDate[key] || [];
            const isToday = key === todayStr;
            const inMonth = view === 'month' ? isCurrentMonth(day) : true;

            return (
              <div
                key={i}
                className={cn(
                  'border-b border-r border-border p-1.5 min-h-[90px]',
                  view === 'week' && 'min-h-[280px]',
                  !inMonth && 'bg-surface/60',
                  i % 7 === 6 && 'border-r-0',
                )}
              >
                <div className={cn(
                  'text-xs mb-1 w-6 h-6 flex items-center justify-center rounded-full',
                  isToday && 'bg-accent text-white font-medium',
                  !isToday && !inMonth && 'text-ink-muted/50',
                  !isToday && inMonth && 'text-ink-secondary',
                )}>
                  {day.getDate()}
                </div>
                <div className="space-y-0.5">
                  {dayMeetings.slice(0, view === 'week' ? 10 : 3).map(m => (
                    <Link
                      key={m.id}
                      to={`/meetings/${m.id}`}
                      className={cn(
                        'block text-[11px] leading-tight px-1.5 py-1 rounded truncate transition-colors',
                        m.status === 'ongoing' ? 'bg-success/10 text-success hover:bg-success/20' :
                        m.status === 'finished' ? 'bg-ink-muted/8 text-ink-muted hover:bg-ink-muted/15' :
                        'bg-accent-light text-accent hover:bg-accent-light/80'
                      )}
                      title={`${formatTime(m.datetime)} ${m.title}`}
                    >
                      <span className="font-mono">{formatTime(m.datetime)}</span>{' '}{m.title}
                    </Link>
                  ))}
                  {dayMeetings.length > (view === 'week' ? 10 : 3) && (
                    <div className="text-[10px] text-ink-muted px-1.5">+{dayMeetings.length - (view === 'week' ? 10 : 3)} 更多</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
