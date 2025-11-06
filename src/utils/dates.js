
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);

export function formatLocal(iso) {
  if (!iso) return '—';
  try {
    return dayjs.utc(iso).local().format('YYYY-MM-DD HH:mm');
  } catch (e) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleString();
  }
}


export function toISOFromLocal(date) {
  if (!date) return null;
 
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  const hh = date.getHours();
  const mm = date.getMinutes();
  const dtLocal = new Date(y, m, d, hh, mm, 0, 0);
  return dtLocal.toISOString();
}
