import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SignIn, Eye, EyeSlash } from '@phosphor-icons/react';

const DEFAULT_USER = 'admin';
const DEFAULT_PASS = 'admin123';

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      if (username === DEFAULT_USER && password === DEFAULT_PASS) {
        sessionStorage.setItem('auth', JSON.stringify({ user: username, ts: Date.now() }));
        navigate('/', { replace: true });
      } else {
        setError('用户名或密码错误');
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="w-full max-w-sm fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent text-white text-2xl font-bold mb-4 shadow-lg shadow-accent/20">
            M
          </div>
          <h1 className="font-display text-2xl font-bold text-ink">AI Meeting Brain</h1>
          <p className="text-sm text-ink-muted mt-1">小团队会议助手 · 登录以继续</p>
        </div>

        <form onSubmit={handleLogin} className="bg-surface-card rounded-2xl border border-border p-6 shadow-sm space-y-5">
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1.5">用户名</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="请输入用户名"
              className="w-full px-3 py-2.5 rounded-lg border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1.5">密码</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="w-full px-3 py-2.5 pr-10 rounded-lg border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
              <button
                type="button"
                onClick={() => setShowPwd(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-secondary cursor-pointer"
              >
                {showPwd ? <EyeSlash size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-sm text-danger bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!username || !password || loading}
            className="btn-pop w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-accent text-white rounded-lg text-sm font-medium hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <SignIn size={18} weight="bold" />
            )}
            {loading ? '登录中…' : '登 录'}
          </button>

          <p className="text-center text-xs text-ink-secondary pt-1">
            Demo 账号：<span className="font-semibold text-ink">admin</span> / <span className="font-semibold text-ink">admin123</span>
          </p>
        </form>
      </div>
    </div>
  );
}
