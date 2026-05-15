import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, CalendarBlank, Users, Trash } from '@phosphor-icons/react';
import { api, type Meeting } from '../lib/api';
import { formatDateTime, getStatusLabel, cn } from '../lib/utils';

export default function Meetings() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', datetime: '', agenda: '', participants: '' });
  const [editId, setEditId] = useState<number | null>(null);

  const load = () => {
    api.meetings.list().then(setMeetings).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      await api.meetings.update(editId, form);
    } else {
      await api.meetings.create(form);
    }
    setForm({ title: '', datetime: '', agenda: '', participants: '' });
    setShowForm(false);
    setEditId(null);
    load();
  };

  const handleEdit = (m: Meeting) => {
    setForm({ title: m.title, datetime: m.datetime.slice(0, 16), agenda: m.agenda, participants: m.participants });
    setEditId(m.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除此会议？')) return;
    await api.meetings.delete(id);
    load();
  };

  if (loading) return <div className="text-ink-muted py-20 text-center text-sm">加载中…</div>;

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold tracking-tight">会议管理</h2>
        <button
          onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ title: '', datetime: '', agenda: '', participants: '' }); }}
          className="flex items-center gap-1.5 text-sm px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent-hover btn-pop cursor-pointer"
        >
          <Plus size={16} weight="bold" /> 新建会议
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="border border-border rounded-lg p-5 bg-surface-card space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-ink-muted mb-1">会议标题</label>
              <input
                required
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent"
                placeholder="例：产品周会"
              />
            </div>
            <div>
              <label className="block text-xs text-ink-muted mb-1">会议时间</label>
              <input
                required
                type="datetime-local"
                value={form.datetime}
                onChange={e => setForm({ ...form, datetime: e.target.value })}
                className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">参会人（逗号分隔）</label>
            <input
              value={form.participants}
              onChange={e => setForm({ ...form, participants: e.target.value })}
              className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent"
              placeholder="张三, 李四, 王五"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">会议议程</label>
            <textarea
              value={form.agenda}
              onChange={e => setForm({ ...form, agenda: e.target.value })}
              rows={3}
              className="w-full border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-accent resize-none"
              placeholder="1. 上周回顾&#10;2. 本周计划&#10;3. 问题讨论"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-accent text-white text-sm rounded-md hover:bg-accent-hover transition-colors">
              {editId ? '保存修改' : '创建会议'}
            </button>
            <button type="button" onClick={() => { setShowForm(false); setEditId(null); }} className="px-4 py-2 text-sm text-ink-muted hover:text-ink transition-colors">
              取消
            </button>
          </div>
        </form>
      )}

      {meetings.length === 0 ? (
        <div className="border border-border rounded-lg py-20 text-center text-sm text-ink-muted">
          暂无会议，点击右上角新建
        </div>
      ) : (() => {
        const active = meetings
          .filter(m => m.status !== 'finished')
          .sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());
        const finished = meetings
          .filter(m => m.status === 'finished')
          .sort((a, b) => new Date(b.datetime).getTime() - new Date(a.datetime).getTime());
        const renderCard = (m: Meeting) => (
          <div key={m.id} className="flex items-center gap-4 px-4 py-3.5 border border-border rounded-lg bg-surface-card card-hover group">
            <div className="w-10 h-10 rounded-md bg-accent-light flex items-center justify-center shrink-0">
              <CalendarBlank size={20} weight="duotone" className="text-accent" />
            </div>
            <Link to={`/meetings/${m.id}`} className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{m.title}</p>
              <p className="text-xs text-ink-muted mt-0.5 flex items-center gap-2">
                <span>{formatDateTime(m.datetime)}</span>
                {m.participants && (
                  <span className="flex items-center gap-0.5">
                    <Users size={12} weight="fill" /> {m.participants.split(',').length}人
                  </span>
                )}
              </p>
            </Link>
            <span className={cn(
              'text-xs px-2 py-0.5 rounded',
              m.status === 'ongoing' ? 'bg-success/10 text-success' :
              m.status === 'finished' ? 'bg-ink-muted/10 text-ink-muted' :
              'bg-accent-light text-accent'
            )}>
              {getStatusLabel(m.status)}
            </span>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => handleEdit(m)} className="p-1.5 text-ink-muted hover:text-ink text-xs">
                编辑
              </button>
              <button onClick={() => handleDelete(m.id)} className="p-1.5 text-ink-muted hover:text-danger">
                <Trash size={16} weight="duotone" />
              </button>
            </div>
          </div>
        );
        return (
          <div className="space-y-4">
            {active.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-medium text-ink-muted uppercase tracking-wider">即将进行</h3>
                {active.map(renderCard)}
              </div>
            )}
            {finished.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-medium text-ink-muted uppercase tracking-wider">已结束</h3>
                {finished.map(renderCard)}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
