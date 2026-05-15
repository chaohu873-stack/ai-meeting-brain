import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(datetime: string) {
  const d = new Date(datetime);
  return d.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' });
}

export function formatTime(datetime: string) {
  const d = new Date(datetime);
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(datetime: string) {
  return `${formatDate(datetime)} ${formatTime(datetime)}`;
}

export function isToday(datetime: string) {
  const d = new Date(datetime);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

export function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    upcoming: '未开始',
    ongoing: '进行中',
    finished: '已结束',
    pending: '待处理',
    in_progress: '进行中',
    done: '已完成',
  };
  return map[status] || status;
}

export function getPriorityLabel(p: string) {
  const map: Record<string, string> = { high: '高', medium: '中', low: '低' };
  return map[p] || p;
}
