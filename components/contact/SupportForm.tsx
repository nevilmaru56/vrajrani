"use client";

import { useEffect, type ReactNode } from "react";
import type { SupportState } from "@/components/contact/types";
import {
  Cards,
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
import { contactPrefs, severities, supportSystems } from "@/lib/inquiry/options";
import { clock, hoursText, officeStatus, sameClock } from "@/lib/office-time";
import { office, replyWithin, site } from "@/lib/site";


export default function SupportForm({
  s,
  set: setS,
  c,
  setC,
  zone,
  now,
  onSent,
  preview,
}: {
  s: SupportState;
  set: <K extends keyof SupportState>(k: K, v: SupportState[K]) => void;
  c: Contact;
  setC: (k: keyof Contact, v: string) => void;
  zone: string;
  now: number;
  onSent: (st: InquiryState) => void;
  preview: ReactNode;
}) {
  const [state, action, pending] = useInquiryAction();
  const [errors, clear] = useLiveErrors(state);
  const errKey: Partial<Record<keyof SupportState, string>> = { text: "description", pref: "contactPref" };
  const set = <K extends keyof SupportState>(k: K, v: SupportState[K]) => {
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

  const id = (k: string) => `support-${k}`;
  const st = now ? officeStatus(new Date(now)) : null;
  const yours = (d: Date) =>
    zone && !sameClock(zone, office.timeZone, d) ? `, ${clock(d, zone)} your time` : "";
  const wa = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent("Hello Vrajrani support, work has stopped on our side and we need help.")}`;
  const sev = s.severity as keyof typeof replyWithin.support;

  return (
    <form action={action} className="relative space-y-12" noValidate>
      <Common kind="support" zone={zone} />
      <ErrorSummary state={state} errors={errors} kind="support" />

      <Group title="How serious is it?" intro="This decides how fast we come back to you.">
        <Cards id={id("severity")} name="severity" label="How serious is it?" hideLegend options={severities} value={s.severity} onChange={(x) => set("severity", x)} error={errors.severity} />
        {s.severity && (
          <p className="text-sm text-ink/65">
            We reply within {hoursText(replyWithin.support[sev])} of office time.
          </p>
        )}
        {s.severity === "down" && (
          <div className="desk-urgent swap" role="note">
            <p className="font-semibold text-ink">If work has stopped, call or WhatsApp us now as well.</p>
            <p className="mt-1 text-sm leading-6 text-ink/70">
              {st?.open && st.closesAt
                ? `We are in the office until ${clock(st.closesAt, office.timeZone)} ${office.zone}${yours(st.closesAt)}.`
                : st?.nextOpen
                  ? `Our office opens at ${clock(st.nextOpen, office.timeZone)} ${office.zone}${yours(st.nextOpen)}. Send this form now, so it is the first thing we see.`
                  : site.hours}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={site.phoneHref} className="desk-pill is-dark">Call {site.phone}</a>
              <a href={wa} className="desk-pill">WhatsApp us</a>
            </div>
          </div>
        )}
      </Group>

      <Group title="What needs help?">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id={id("system")} label="System" error={errors.system}>
            <select id={id("system")} name="system" value={s.system} onChange={(e) => set("system", e.target.value)} {...errProps(id("system"), errors.system)} className={inputCls}>
              <option value="">Choose one</option>
              {supportSystems.map((x) => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </Field>
          <Pills
            id={id("client")}
            name="client"
            label="Do you already work with us?"
            optional
            options={[
              { id: "yes", label: "Yes" },
              { id: "no", label: "Not yet" },
            ]}
            value={s.client}
            onChange={(x) => set("client", x as SupportState["client"])}
          />
        </div>
        <Field id={id("description")} label="What happens?" hint="What were you trying to do, what happened instead, and since when? Error messages help a lot." error={errors.description}>
          <textarea id={id("description")} name="description" rows={6} value={s.text} onChange={(e) => set("text", e.target.value)} {...errProps(id("description"), errors.description)} className={inputCls} />
        </Field>
      </Group>

      <Group title="About you">
        <ContactFields kind="support" c={c} set={setContact} errors={errors} />
        <Pills id={id("contactPref")} name="contactPref" label="How should we reach you?" optional options={contactPrefs} value={s.pref} onChange={(x) => set("pref", x)} />
      </Group>

      {preview}
      <SubmitRow pending={pending} label="Send to support" />
    </form>
  );
}
