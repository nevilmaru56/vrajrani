"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { submitInquiry, type InquiryState } from "@/lib/inquiry/actions";
import type { Kind } from "@/lib/inquiry/options";

export const inputCls =
  "desk-input mt-2 w-full rounded-xl border border-ink/15 bg-[#fffaf0] px-4 py-3 text-base text-ink placeholder:text-ink/45 transition-colors focus:border-gold-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/45 aria-invalid:border-red-700";

export type Contact = { name: string; email: string; phone: string; company: string };
export const emptyContact: Contact = { name: "", email: "", phone: "", company: "" };

type Errors = Partial<Record<string, string>>;

export function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[15px] font-medium text-ink">
        {label}
        {optional && <span className="font-mono text-[11px] font-normal text-ink/65">Optional</span>}
      </label>
      {hint && <p className="mt-1 text-sm leading-6 text-ink/65">{hint}</p>}
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

/* aria props for an input that may have an error. */
export const errProps = (id: string, error?: string) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

export function Group({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <fieldset className="desk-group">
      <legend className="font-display text-[1.7rem] font-semibold leading-tight text-ink">{title}</legend>
      {intro && <p className="mt-1 max-w-xl text-sm leading-6 text-ink/65">{intro}</p>}
      <div className="mt-6 space-y-6">{children}</div>
    </fieldset>
  );
}

/* A row of radio pills. Native radios, so arrow keys and forms just work. */
export function Pills({
  id,
  name,
  label,
  options,
  value,
  onChange,
  error,
  optional,
}: {
  id: string;
  name: string;
  label: string;
  options: readonly { id: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  error?: string;
  optional?: boolean;
}) {
  return (
    <fieldset id={id} {...errProps(id, error)} tabIndex={-1} className="outline-none">
      <legend className="flex w-full items-baseline justify-between gap-3 text-[15px] font-medium text-ink">
        {label}
        {optional && <span className="font-mono text-[11px] font-normal text-ink/65">Optional</span>}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.id} className={`desk-pill ${value === o.id ? "is-on" : ""}`}>
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/* Radio cards with a short explanation under each choice. */
export function Cards({
  id,
  name,
  label,
  options,
  value,
  onChange,
  error,
  cols = 3,
  hideLegend,
}: {
  id: string;
  name: string;
  label: string;
  options: readonly { id: string; label: string; hint?: string }[];
  value: string;
  onChange: (v: string) => void;
  error?: string;
  cols?: 2 | 3 | 4;
  hideLegend?: boolean;
}) {
  const grid = cols === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3";
  return (
    <fieldset id={id} {...errProps(id, error)} tabIndex={-1} className="outline-none">
      <legend className={hideLegend ? "sr-only" : "text-[15px] font-medium text-ink"}>{label}</legend>
      <div className={`grid gap-3 ${hideLegend ? "" : "mt-3"} ${grid}`}>
        {options.map((o) => (
          <label key={o.id} className={`desk-card ${value === o.id ? "is-on" : ""}`}>
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
              className="sr-only"
            />
            <span className="block font-semibold text-ink">{o.label}</span>
            {o.hint && <span className="mt-1 block text-sm leading-6 text-ink/65">{o.hint}</span>}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/* Toggle chips for several choices. They post as hidden inputs. */
export function Chips({
  name,
  label,
  options,
  values,
  onToggle,
  max,
  noInputs = false,
}: {
  name: string;
  label: string;
  options: readonly { id: string; label: string }[];
  values: string[];
  onToggle: (id: string) => void;
  max?: number;
  // When several chip groups share one field, the form writes the values once.
  noInputs?: boolean;
}) {
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map((o) => {
          const on = values.includes(o.id);
          const full = !on && max !== undefined && values.length >= max;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              disabled={full}
              onClick={() => onToggle(o.id)}
              className={`desk-pill ${on ? "is-on" : ""}`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      {!noInputs &&
        values.map((x) => (
          <input key={x} type="hidden" name={name} value={x} />
        ))}
    </div>
  );
}

export function ContactFields({
  kind,
  c,
  set,
  errors,
}: {
  kind: Kind;
  c: Contact;
  set: (k: keyof Contact, v: string) => void;
  errors: Errors;
}) {
  const id = (k: string) => `${kind}-${k}`;
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Field id={id("name")} label="Your name" error={errors.name}>
        <input id={id("name")} name="name" required autoComplete="name" value={c.name} onChange={(e) => set("name", e.target.value)} {...errProps(id("name"), errors.name)} className={inputCls} />
      </Field>
      <Field id={id("email")} label="Email" error={errors.email}>
        <input id={id("email")} name="email" type="email" required autoComplete="email" value={c.email} onChange={(e) => set("email", e.target.value)} {...errProps(id("email"), errors.email)} className={inputCls} />
      </Field>
      <Field id={id("phone")} label="Mobile number" hint="With the country code, so we can reach you anywhere." error={errors.phone}>
        <input id={id("phone")} name="phone" type="tel" required autoComplete="tel" placeholder="+91 98765 43210" value={c.phone} onChange={(e) => set("phone", e.target.value)} {...errProps(id("phone"), errors.phone)} className={inputCls} />
      </Field>
      <Field id={id("company")} label="Company" optional hint="Leave it empty if you write for yourself.">
        <input id={id("company")} name="company" autoComplete="organization" value={c.company} onChange={(e) => set("company", e.target.value)} className={inputCls} />
      </Field>
    </div>
  );
}

/* The fields every request sends along: its type, the time zone and a trap for bots. */
export function Common({ kind, zone }: { kind: Kind; zone: string }) {
  return (
    <>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="timezone" value={zone} />
      <div aria-hidden="true" className="absolute -left-[9999px] top-0">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
    </>
  );
}

const idle: InquiryState = { status: "idle" };

/* Sends a request. The time the form opened travels along, so the server can
   ignore forms sent faster than a person could fill them in. It is added here
   rather than in a hidden field, because React clears fields after each try. */
export function useInquiryAction() {
  const opened = useRef(0);
  useEffect(() => {
    opened.current = Date.now();
  }, []);
  return useActionState(async (prev: InquiryState, fd: FormData) => {
    fd.set("t", String(opened.current));
    return submitInquiry(prev, fd);
  }, idle);
}

/* The errors from the last try, minus the ones the visitor has since fixed. */
export function useLiveErrors(state: InquiryState) {
  const [cleared, setCleared] = useState<{ s: InquiryState; keys: string[] }>({ s: state, keys: [] });
  const keys = cleared.s === state ? cleared.keys : [];
  const errors: Errors = Object.fromEntries(
    Object.entries(state.errors ?? {}).filter(([k]) => !keys.includes(k)),
  );
  const clear = (k: string) => {
    if (state.errors?.[k] && !keys.includes(k)) setCleared({ s: state, keys: [...keys, k] });
  };
  return [errors, clear] as const;
}

/* Lists what needs fixing, and takes the focus so nobody misses it. */
export function ErrorSummary({ state, errors, kind }: { state: InquiryState; errors: Errors; kind: Kind }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status === "error") box.current?.focus();
  }, [state]);
  const entries = Object.entries(errors);
  const fieldErrors = Object.keys(state.errors ?? {}).length > 0;
  if (state.status !== "error" || (fieldErrors && entries.length === 0)) return null;
  return (
    <div ref={box} tabIndex={-1} role="alert" className="desk-alert">
      <p className="font-semibold">{state.message}</p>
      {entries.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {entries.map(([k, msg]) => (
            <li key={k}>
              <a href={`#${kind}-${k}`} className="underline underline-offset-4">
                {msg}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SealIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M12 2.6c1.2 0 1.6 1.1 2.7 1.4s2.1-.4 3 .4.2 2 .7 3 1.7 1.3 1.7 2.6-1.1 1.6-1.4 2.7.4 2.1-.4 3-2 .2-3 .7-1.3 1.7-2.6 1.7-1.6-1.1-2.7-1.4-2.1.4-3-.4-.2-2-.7-3S3.6 12.6 3.6 11.3s1.1-1.6 1.4-2.7-.4-2.1.4-3 2-.2 3-.7S10.7 2.6 12 2.6Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path d="M8.2 13.6 7.4 9.8l2.4 1.6L12 8.2l2.2 3.2 2.4-1.6-.8 3.8Z" fill="#f0d68a" />
    </svg>
  );
}

export function SubmitRow({ pending, label, children }: { pending: boolean; label: string; children?: ReactNode }) {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-4">
      <button type="submit" disabled={pending} className="desk-send">
        <SealIcon className="size-5 text-royal" />
        {pending ? "Sealing your letter" : label}
      </button>
      {children}
      <p className="w-full max-w-xl text-sm leading-6 text-ink/65">
        We use your details only to answer this request, never for marketing. See our{" "}
        <Link href="/privacy" className="underline underline-offset-4">
          privacy policy
        </Link>
        .
      </p>
    </div>
  );
}
