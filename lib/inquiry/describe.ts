// Plain-language descriptions of a request, shared by the letter on the page
// and the emails, so both always say the same thing.
import { addWorkingHours, callWindows, cityOf, clock, dayLabel, isoDayLabel, sameClock, windowOnOffice } from "@/lib/office-time";
import { contactPrefs, severities, type Values } from "@/lib/inquiry/options";
import { office, replyWithin } from "@/lib/site";

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export const prefLabel = (id: string) => contactPrefs.find((c) => c.id === id)?.label ?? "";

export const severityOf = (id: string) => severities.find((s) => s.id === id);

/* "Mon 14 Dec, Tue 15 Dec, morning: 09:00 to 12:00 Berlin time, which is 13:30 to 16:30 IST" */
export function describeCallTime(v: Pick<Values, "callDays" | "callWindow" | "timezone">) {
  const w = callWindows.find((x) => x.id === v.callWindow);
  const days = v.callDays.map(isoDayLabel).join(", ");
  if (!w) return days;
  const local = `${hhmm(w.from)} to ${hhmm(w.to)}`;
  const head = days ? `${days}, ${w.label.toLowerCase()}` : w.label;
  if (!v.timezone || sameClock(v.timezone, office.timeZone)) return `${head}: ${local} ${office.zone}`;
  const conv = v.callDays[0] ? windowOnOffice(v.callDays[0], w.id, v.timezone) : null;
  return `${head}: ${local} ${cityOf(v.timezone)} time${conv ? `, which is ${conv.officeFrom} to ${conv.officeTo} ${office.zone}` : ""}`;
}

/* How many working hours we promise for the first personal reply. */
export function replyHours(v: Pick<Values, "kind" | "severity">) {
  if (v.kind === "call") return replyWithin.call;
  if (v.kind === "support") return replyWithin.support[(v.severity || "minor") as keyof typeof replyWithin.support];
  return replyWithin.project;
}

export const replyBy = (sentAt: Date, v: Pick<Values, "kind" | "severity">) => addWorkingHours(sentAt, replyHours(v));

/* "Fri 11 Dec, 13:30 Berlin time (18:00 IST)", or just the office time for
   visitors in India. With you set, it says "your time" instead of the city. */
export function whenText(date: Date, timeZone: string, you = false) {
  const ourDay = dayLabel(date, office.timeZone);
  const ours = `${clock(date, office.timeZone)} ${office.zone}`;
  if (!timeZone || sameClock(timeZone, office.timeZone, date)) return `${ourDay}, ${ours}`;
  const theirDay = dayLabel(date, timeZone);
  const label = you ? "your time" : `${cityOf(timeZone)} time`;
  return `${theirDay}, ${clock(date, timeZone)} ${label} (${theirDay === ourDay ? ours : `${ourDay}, ${ours}`})`;
}
