import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { SquaresFour, CalendarBlank, ListChecks, Gear, MagnifyingGlass, Calendar, TreeStructure, BookOpen, SignOut } from '@phosphor-icons/react';
import { cn } from '../lib/utils';
import SearchDialog from './SearchDialog';

const navItems = [
  { to: '/', icon: SquaresFour, label: '仪表盘', color: 'text-indigo-600', bg: 'bg-indigo-100' },
  { to: '/meetings', icon: CalendarBlank, label: '会议', color: 'text-emerald-600', bg: 'bg-emerald-100' },
  { to: '/calendar', icon: Calendar, label: '日历', color: 'text-sky-600', bg: 'bg-sky-100' },
  { to: '/decisions', icon: TreeStructure, label: '决策追踪', color: 'text-amber-600', bg: 'bg-amber-100' },
  { to: '/todos', icon: ListChecks, label: '待办', color: 'text-rose-600', bg: 'bg-rose-100' },
  { to: '/settings', icon: Gear, label: '设置', color: 'text-slate-600', bg: 'bg-slate-100' },
  { to: '/guide', icon: BookOpen, label: '使用说明', color: 'text-violet-600', bg: 'bg-violet-100' },
];

export default function Layout() {
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem('auth');
    navigate('/login', { replace: true });
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="min-h-screen flex bg-surface">
      <aside className="w-60 border-r border-border bg-surface-card flex flex-col shrink-0 shadow-[1px_0_12px_-4px_rgba(13,148,136,0.06)]">
        <div className="px-5 py-6">
          <h1 className="font-display text-lg font-bold tracking-tight text-ink flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-accent text-white text-xs font-bold">M</span>
            会议助手
          </h1>
          <p className="text-[11px] text-ink-muted mt-1 tracking-wide pl-9">AI Meeting Brain</p>
        </div>

        <button
          onClick={() => setSearchOpen(true)}
          className="mx-3 mb-4 flex items-center gap-2 px-3 py-2.5 border border-border rounded-lg text-xs text-ink-muted hover:bg-surface-hover hover:border-accent/30 cursor-pointer glow-ring"
        >
          <MagnifyingGlass size={16} weight="bold" className="text-ink-muted" />
          <span className="flex-1 text-left">搜索…</span>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 bg-surface rounded-md border border-border">⌘K</kbd>
        </button>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map(({ to, icon: Icon, label, color, bg }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'sidebar-link flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm cursor-pointer relative z-10',
                  isActive
                    ? 'bg-surface-hover text-ink font-medium shadow-sm shadow-slate-200/50'
                    : 'text-ink-secondary hover:text-ink'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <div className={cn('p-1.5 rounded-md', isActive ? bg : 'bg-transparent')}>
                    <Icon size={18} weight={isActive ? 'duotone' : 'regular'} className={isActive ? color : ''} />
                  </div>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mx-3 mb-2 px-1">
          <button
            onClick={handleLogout}
            className="sidebar-link flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-ink-secondary hover:text-danger hover:bg-red-50 w-full cursor-pointer"
          >
            <div className="p-1.5 rounded-md bg-transparent">
              <SignOut size={18} />
            </div>
            退出登录
          </button>
        </div>
        <div className="mx-3 mb-4 px-3 py-3 rounded-lg bg-surface text-[11px] text-ink-muted">
          v2.0 · AI Meeting Brain
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-8 py-8">
          <Outlet />
        </div>
      </main>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
