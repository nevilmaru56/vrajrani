// Time helpers shared by the browser and the server. Everything is computed on
// real clocks through Intl, so other time zones, half-hour offsets and daylight
// saving are handled without a library.
import { office } from "@/lib/site";

export type Parts = { y: number; mo: number; d: number; h: number; mi: number; wd: number };

const DAY = 86_400_000;
const WD: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const cache = new Map<string, Intl.DateTimeFormat>();

function partsFormat(timeZone: string) {
  let f = cache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      weekday: "short",
    });
    cache.set(timeZone, f);
  }
  return f;
}

export function partsIn(date: Date, timeZone: string): Parts {
  const o: Record<string, string> = {};
  for (const p of partsFormat(timeZone).formatToParts(date)) o[p.type] = p.value;
  return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, wd: WD[o.weekday] ?? 0 };
}

/* Minutes the zone is ahead of UTC at that moment. */
export function offsetMin(date: Date, timeZone: string) {
  const p = partsIn(date, timeZone);
  const minute = Math.floor(date.getTime() / 60_000) * 60_000;
  return Math.round((Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) - minute) / 60_000);
}

/* The moment when the clock in that zone shows this date and minute of the day. */
export function zonedTime(y: number, mo: number, d: number, minutes: number, timeZone: string) {
  const guess = Date.UTC(y, mo - 1, d, 0, minutes);
  let t = guess - offsetMin(new Date(guess), timeZone) * 60_000;
  const again = guess - offsetMin(new Date(t), timeZone) * 60_000;
  if (again !== t) t = again;
  return new Date(t);
}

export function validZone(timeZone: string) {
  if (!timeZone || timeZone.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}

// Old zone names that browsers still report, with the names people use today.
const RENAMED: Record<string, string> = {
  Calcutta: "Kolkata",
  Saigon: "Ho Chi Minh City",
  Katmandu: "Kathmandu",
  Rangoon: "Yangon",
  Kiev: "Kyiv",
};

/* "Europe/Berlin" becomes "Berlin", "America/Argentina/Buenos_Aires" becomes "Buenos Aires". */
export const cityOf = (timeZone: string) => {
  const last = (timeZone.split("/").pop() ?? timeZone).replace(/_/g, " ");
  return RENAMED[last] ?? last;
};

export const sameClock = (a: string, b: string, at = new Date()) => offsetMin(at, a) === offsetMin(at, b);

export const clock = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);

export const dayLabel = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short", day: "numeric", month: "short" }).format(date);

const pad = (n: number) => String(n).padStart(2, "0");
export const isoDay = (p: Parts) => `${p.y}-${pad(p.mo)}-${pad(p.d)}`;

/* Is the office open now, and when does it next open or close? */
export function officeStatus(now: Date) {
  const p = partsIn(now, office.timeZone);
  const mins = p.h * 60 + p.mi;
  const open = office.days.includes(p.wd) && mins >= office.open && mins < office.close;
  return {
    open,
    local: p,
    closesAt: open ? zonedTime(p.y, p.mo, p.d, office.close, office.timeZone) : null,
    nextOpen: open ? null : nextOpening(now),
  };
}

export function nextOpening(from: Date): Date {
  for (let i = 0; i < 9; i++) {
    const p = partsIn(new Date(from.getTime() + i * DAY), office.timeZone);
    if (!office.days.includes(p.wd)) continue;
    const start = zonedTime(p.y, p.mo, p.d, office.open, office.timeZone);
    if (start.getTime() > from.getTime()) return start;
  }
  return from;
}

/* Adds working hours on the office clock, skipping evenings and closed days. */
export function addWorkingHours(from: Date, hours: number): Date {
  let left = hours * 60;
  let t = from.getTime();
  for (let guard = 0; guard < 40 && left > 0; guard++) {
    const st = officeStatus(new Date(t));
    if (!st.open || !st.closesAt) {
      t = (st.nextOpen ?? new Date(t + DAY)).getTime();
      continue;
    }
    const avail = (st.closesAt.getTime() - t) / 60_000;
    if (avail >= left) return new Date(t + left * 60_000);
    left -= avail;
    t = st.closesAt.getTime();
  }
  return new Date(t);
}

/* Time windows a visitor can pick for a call, on their own clock. */
export const callWindows = [
  { id: "morning", label: "Morning", from: 9 * 60, to: 12 * 60 },
  { id: "midday", label: "Midday", from: 12 * 60, to: 15 * 60 },
  { id: "afternoon", label: "Afternoon", from: 15 * 60, to: 18 * 60 },
  { id: "evening", label: "Evening", from: 18 * 60, to: 21 * 60 },
] as const;

export type Fit = "full" | "part" | "none";

/* One window on one day, converted to the office clock, with how much of it is in office hours. */
export function windowOnOffice(dayIso: string, windowId: string, visitorZone: string) {
  const w = callWindows.find((x) => x.id === windowId);
  if (!w) return null;
  const [y, mo, d] = dayIso.split("-").map(Number);
  const from = zonedTime(y, mo, d, w.from, visitorZone);
  const to = zonedTime(y, mo, d, w.to, visitorZone);
  let inside = 0;
  let total = 0;
  for (let t = from.getTime(); t < to.getTime(); t += 30 * 60_000) {
    total++;
    if (officeStatus(new Date(t)).open) inside++;
  }
  const fit: Fit = inside === 0 ? "none" : inside === total ? "full" : "part";
  return { from, to, fit, officeFrom: clock(from, office.timeZone), officeTo: clock(to, office.timeZone) };
}

/* The next days a visitor can choose for a call, on their own calendar, skipping
   the weekdays the office is closed. */
export function upcomingDays(now: Date, visitorZone: string, count = 6) {
  const out: { iso: string; label: string }[] = [];
  for (let i = 1; out.length < count && i < 16; i++) {
    const t = new Date(now.getTime() + i * DAY);
    const p = partsIn(t, visitorZone);
    if (!office.days.includes(p.wd)) continue;
    out.push({ iso: isoDay(p), label: dayLabel(t, visitorZone) });
  }
  return out;
}

/* Short label for an ISO day, for emails and the letter. */
export function isoDayLabel(iso: string) {
  const [y, mo, d] = iso.split("-").map(Number);
  return dayLabel(new Date(Date.UTC(y, mo - 1, d, 12)), "UTC");
}

const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight"];

/* 8 becomes "one working day", 4 becomes "four working hours". */
export function hoursText(h: number) {
  if (h === 8) return "one working day";
  if (h === 16) return "two working days";
  return `${words[h] ?? h} working hour${h === 1 ? "" : "s"}`;
}
