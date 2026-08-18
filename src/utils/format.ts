import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns';

export function timeAgo(iso: string): string {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return '';
  }
}

export function formatDateTime(iso: string): string {
  try {
    return format(new Date(iso), 'd MMM yyyy, h:mm a');
  } catch {
    return '';
  }
}

export function formatDay(iso: string): string {
  try {
    const date = new Date(iso);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'EEEE, d MMM');
  } catch {
    return '';
  }
}

export function relativeLabel(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}