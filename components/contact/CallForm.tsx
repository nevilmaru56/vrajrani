"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import type { CallState } from "@/components/contact/types";
import {
  Common,
  ContactFields,
  ErrorSummary,
  Field,
  Group,
  Pills,
  SubmitRow,
  errProps,
  inputCls,
  useInquiryAction,
  useLiveErrors,
  type Contact,
} from "@/components/contact/ui";
import type { InquiryState } from "@/lib/inquiry/actions";
import { callTypes, serviceGroups, serviceTypes } from "@/lib/inquiry/options";
import { callWindows, cityOf, clock, sameClock, upcomingDays, windowOnOffice, zonedTime, partsIn } from "@/lib/office-time";
import { office } from "@/lib/site";

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const fitText = { full: "In our office hours", part: "Partly in our office hours", none: "Outside our office hours" } as const;

export default function CallForm({
  s,
  set: setS,
  c,
  setC,
  zone,
  now,
  onSent,
  preview,
}: {
  s: CallState;
  set: <K extends keyof CallState>(k: K, v: CallState[K]) => void;
  c: Contact;
  setC: (k: keyof Contact, v: string) => void;
  zone: string;
  now: number;
  onSent: (st: InquiryState) => void;
  preview: ReactNode;
}) {
  const [state, action, pending] = useInquiryAction();
  const [errors, clear] = useLiveErrors(state);
  const errKey: Partial<Record<keyof CallState, string>> = { topic: "service", type: "contactPref", days: "callDays", window: "callWindow", note: "description" };
  const set = <K extends keyof CallState>(k: K, v: CallState[K]) => {
    clear(errKey[k] ?? k);
    setS(k, v);
  };
  const setContact = (k: keyof Contact, v: string) => {
    clear(k);
    setC(k, v);
  };
  useEffect(() => {
    if (state.status === "success") onSent(state);
  }, [state, onSent]);

  const live = now > 0 && zone !== "";
  const days = useMemo(() => (live ? upcomingDays(new Date(now), zone) : []), [live, now, zone]);
  const twoClocks = live && !sameClock(zone, office.timeZone, new Date(now));
  // Office hours shown on the visitor's clock, for a nearby working day.
  const officeOnYours = useMemo(() => {
    if (!twoClocks || !days[0]) return "";
    const p = partsIn(new Date(now + 86_400_000), office.timeZone);
    const a = zonedTime(p.y, p.mo, p.d, office.open, office.timeZone);
    const b = zonedTime(p.y, p.mo, p.d, office.close, office.timeZone);
    return `${clock(a, zone)} to ${clock(b, zone)} your time`;
  }, [twoClocks, days, now, zone]);
  const refDay = s.days[0] ?? days[0]?.iso ?? "";

  const toggleDay = (iso: string) =>
    set("days", s.days.includes(iso) ? s.days.filter((d) => d !== iso) : [...s.days, iso].slice(0, 3));
  const id = (k: string) => `call-${k}`;

  return (
    <form action={action} className="relative space-y-12" noValidate>
      <Common kind="call" zone={zone} />
      <ErrorSummary state={state} errors={errors} kind="call" />

      <Group title="What should we talk about?" intro="Thirty minutes with a consultant, free and without obligation.">
        <Field id={id("service")} label="Topic" error={errors.service}>
          <select id={id("service")} name="service" value={s.topic} onChange={(e) => set("topic", e.target.value)} {...errProps(id("service"), errors.service)} className={inputCls}>
            <option value="">Choose a topic</option>
            {serviceGroups.map((g) => (
              <optgroup key={g} label={g}>
                {serviceTypes
                  .filter((x) => x.group === g)
                  .map((x) => (
                    <option key={x.id} value={x.id}>{x.label}</option>
                  ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <Pills id={id("contactPref")} name="contactPref" label="How would you like to talk?" options={callTypes} value={s.type} onChange={(x) => set("type", x)} error={errors.contactPref} />
      </Group>

      <Group
        title="When suits you?"
        intro={
          live
            ? `Times are on your clock${twoClocks ? ` in ${cityOf(zone)}` : ""}. Our office hours are ${hhmm(office.open)} to ${hhmm(office.close)} ${office.zone}${officeOnYours ? `, which is ${officeOnYours}` : ""}.`
            : `Our office hours are ${hhmm(office.open)} to ${hhmm(office.close)} ${office.zone}.`
        }
      >
        <fieldset id={id("callDays")} tabIndex={-1} className="outline-none" {...errProps(id("callDays"), errors.callDays)}>
          <legend className="flex w-full items-baseline justify-between text-[15px] font-medium">
            Days
            <span className="font-mono text-[11px] font-normal text-ink/65">Up to three</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Days">
            {days.length === 0 && <span className="desk-pill is-ghost">Loading days</span>}
            {days.map((d) => {
              const on = s.days.includes(d.iso);
              return (
                <button key={d.iso} type="button" aria-pressed={on} disabled={!on && s.days.length >= 3} onClick={() => toggleDay(d.iso)} className={`desk-pill ${on ? "is-on" : ""}`}>
                  {d.label}
                </button>
              );
            })}
          </div>
          {s.days.map((d) => (
            <input key={d} type="hidden" name="callDays" value={d} />
          ))}
          {errors.callDays && (
            <p id={`${id("callDays")}-error`} className="mt-2 text-sm text-red-700">{errors.callDays}</p>
          )}
        </fieldset>

        <fieldset id={id("callWindow")} tabIndex={-1} className="outline-none" {...errProps(id("callWindow"), errors.callWindow)}>
          <legend className="text-[15px] font-medium">Time of day</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {callWindows.map((w) => {
              const conv = live && refDay ? windowOnOffice(refDay, w.id, zone) : null;
              return (
                <label key={w.id} className={`desk-card ${s.window === w.id ? "is-on" : ""}`}>
                  <input type="radio" name="callWindow" value={w.id} checked={s.window === w.id} onChange={() => set("window", w.id)} className="sr-only" />
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold text-ink">{w.label}</span>
                    <span className="font-mono text-[13px] text-ink/70">{hhmm(w.from)} to {hhmm(w.to)}</span>
                  </span>
                  {conv && (
                    <span className="mt-2 flex items-center gap-2 text-sm text-ink/65">
                      <span className={`desk-fit fit-${conv.fit}`} aria-hidden="true" />
                      {twoClocks ? `${conv.officeFrom} to ${conv.officeTo} ${office.zone}. ` : ""}
                      {fitText[conv.fit]}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
          {errors.callWindow && (
            <p id={`${id("callWindow")}-error`} className="mt-2 text-sm text-red-700">{errors.callWindow}</p>
          )}
          <p className="mt-3 text-sm leading-6 text-ink/65">
            Outside our hours is fine too. We will do our best, or suggest the nearest time that works for both of us.
          </p>
        </fieldset>
      </Group>

      <Group title="About you">
        <ContactFields kind="call" c={c} set={setContact} errors={errors} />
      </Group>

      <Group title="Anything we should prepare?">
        <Field id={id("description")} label="A note for the consultant" optional>
          <textarea id={id("description")} name="description" rows={4} maxLength={1500} value={s.note} onChange={(e) => set("note", e.target.value)} placeholder="For example: we use Odoo 16 and want to know if upgrading makes sense." className={inputCls} />
        </Field>
        <label className="desk-check">
          <input type="checkbox" name="nda" value="yes" checked={s.nda} onChange={(e) => set("nda", e.target.checked)} />
          <span>
            <span className="block font-medium text-ink">Send me an NDA before the call</span>
            <span className="block text-sm leading-6 text-ink/65">Useful when you want to talk about something confidential.</span>
          </span>
        </label>
      </Group>

      {preview}
      <SubmitRow pending={pending} label="Request the call" />
    </form>
  );
}
