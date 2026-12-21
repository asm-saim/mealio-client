const DHAKA = "Asia/Dhaka";

/** Today's calendar date in Bangladesh, as YYYY-MM-DD */
export const todayInDhaka = () => new Intl.DateTimeFormat("en-CA", { timeZone: DHAKA }).format(new Date());

export function addDaysISO(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Event dates are stored as UTC midnight, so they must be formatted in UTC to avoid shifting a day
export const formatEventDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: DHAKA,
  });

export function timeAgo(iso: string) {
  const seconds = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}


/** "Today", "Tomorrow", "In 5 days", "3 days ago" (Bangladesh calendar days) */
export function relativeEventDay(iso: string) {
  const eventDay = Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
  const today = Date.parse(`${todayInDhaka()}T00:00:00Z`);
  const diff = Math.round((eventDay - today) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return diff > 0 ? `In ${diff} days` : `${-diff} days ago`;
}