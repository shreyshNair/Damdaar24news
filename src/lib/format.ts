const TZ = "Asia/Kolkata";

const dateTimeFmt = new Intl.DateTimeFormat("hi-IN", {
  timeZone: TZ,
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const timeFmt = new Intl.DateTimeFormat("hi-IN", {
  timeZone: TZ,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const dayFmt = new Intl.DateTimeFormat("hi-IN", {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** "7 दिसंबर 2026, 3:15 pm" — deterministic, safe to render on server. */
export function formatDateTime(iso: string) {
  return dateTimeFmt.format(new Date(iso));
}

export function formatTime(iso: string) {
  return timeFmt.format(new Date(iso));
}

export function formatDay(d: Date) {
  return dayFmt.format(d);
}

/** "5 मिनट पहले" — depends on the clock, so only call on the client. */
export function timeAgo(iso: string, now = Date.now()) {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return "अभी-अभी";
  if (min < 60) return `${min} मिनट पहले`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} घंटे पहले`;
  return formatDateTime(iso);
}
