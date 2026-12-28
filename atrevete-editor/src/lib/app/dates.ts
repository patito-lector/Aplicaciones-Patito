const relative = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
const absolute = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' });
const DAY = 86_400_000;

/** "hoy", "ayer", "hace 5 días"; pasado un mes, la fecha. */
export function formatDay(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((start(date) - start(now)) / DAY);
  return days > -31 && days <= 0 ? relative.format(days, 'day') : absolute.format(date);
}
