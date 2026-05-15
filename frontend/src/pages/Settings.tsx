import { useEffect, useState } from 'react';
import { Save, Eye, EyeOff } from 'lucide-react';
import { api } from '../lib/api';

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('https://api.deepseek.com');
  const [model, setModel] = useState('deepseek-v4-pro');
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.settings.get().then(s => {
      setApiKey(s.openai_api_key || '');
      setBaseUrl(s.openai_base_url || 'https://api.deepseek.com');
      setModel(s.openai_model || 'deepseek-v4-pro');
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await Promise.all([
      api.settings.set('openai_api_key', apiKey),
      api.settings.set('openai_base_url', baseUrl),
      api.settings.set('openai_model', model),
    ]);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 fade-in">
      <h2 className="font-display text-2xl font-semibold tracking-tight">设置</h2>

      <div className="border border-border rounded-lg p-6 bg-surface-card space-y-5 max-w-xl">
        <h3 className="font-display text-base font-medium">AI 服务配置</h3>
        <p className="text-xs text-ink-muted -mt-3">
          配置 OpenAI 兼容的 API 以启用 AI 摘要生成和待办提取功能。支持 OpenAI、DeepSeek、Kimi 等兼容接口。
        </p>

        <div>
          <label className="block text-xs text-ink-muted mb-1">API Key</label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              className="w-full border border-border rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent pr-10"
              placeholder="sk-..."
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
            >
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs text-ink-muted mb-1">API Base URL（可选）</label>
          <input
            value={baseUrl}
            onChange={e => setBaseUrl(e.target.value)}
            className="w-full border border-border rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent"
            placeholder="https://api.deepseek.com"
          />
        </div>

        <div>
          <label className="block text-xs text-ink-muted mb-1">模型</label>
          <input
            value={model}
            onChange={e => setModel(e.target.value)}
            className="w-full border border-border rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus:border-accent"
            placeholder="deepseek-v4-pro"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-1.5 px-4 py-2 bg-accent text-white text-sm rounded-md hover:bg-accent-hover transition-colors disabled:opacity-50"
        >
          <Save size={14} /> {saving ? '保存中…' : saved ? '已保存' : '保存配置'}
        </button>
      </div>
    </div>
  );
}
