// Time formatting helpers — 12-hour format throughout the app

export function format12h(date) {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  let h = d.getHours();
  const m = d.getMinutes();
  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  const mm = m < 10 ? `0${m}` : `${m}`;
  return `${h}:${mm} ${period}`;
}

export function format12hShort(date) {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  let h = d.getHours();
  const period = h >= 12 ? 'pm' : 'am';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}${period}`;
}

export function hourTo12(hour) {
  const period = hour >= 12 ? 'PM' : 'AM';
  let h = hour % 12;
  if (h === 0) h = 12;
  return `${h}:00 ${period}`;
}

export function relativeTime(date) {
  const d = date instanceof Date ? date : new Date(date);
  const diff = (d - new Date()) / 60000; // mins
  if (diff < -1) return `${Math.abs(Math.round(diff))} min ago`;
  if (diff < 60) return `in ${Math.round(diff)} min`;
  if (diff < 240) return `in ${Math.round(diff / 60)} hours`;
  return format12h(d);
}

export function dayLabel(date) {
  const d = date instanceof Date ? date : new Date(date);
  const today = new Date();
  const diff = Math.floor((d - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return d.toLocaleDateString([], { weekday: 'long' });
}
