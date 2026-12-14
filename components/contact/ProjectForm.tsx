"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Cards,
  Chips,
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
import { aiCatalog } from "@/lib/ai-catalog";
import type { InquiryState } from "@/lib/inquiry/actions";
import {
  aiServiceIds,
  budgetOpen,
  budgetRanges,
  contactPrefs,
  currencies,
  devCounts,
  engagements,
  expertise,
  industries,
  priorities,
  sectors,
  serviceGroups,
  serviceTypes,
  smallKinds,
  teamSizes,
  type Currency,
  type Values,
} from "@/lib/inquiry/options";

/* "Also interested in", in groups. The AI services open on request, since
   there are many of them. */
const EXTRA_MAX = 8;
const plainGroups = [
  { title: "Odoo", options: serviceTypes.filter((s) => s.group === "Odoo") },
  { title: "ERP, apps and web", options: serviceTypes.filter((s) => s.group === "Software" || s.group === "Apps and web") },
];
const aiGroups = aiCatalog.map((a) => ({ title: a.title, options: a.services.map((s) => ({ id: s.id, label: s.title })) }));
const aiTotal = aiGroups.reduce((n, g) => n + g.options.length, 0);

export default function ProjectForm({
  v,
  set: setV,
  toggle,
  c,
  setC,
  zone,
  currency,
  setCurrency,
  fromGuide,
  onGuide,
  onSent,
  preview,
}: {
  v: Values;
  set: <K extends keyof Values>(k: K, val: Values[K]) => void;
  toggle: (k: "extras" | "expertise", val: string) => void;
  c: Contact;
  setC: (k: keyof Contact, val: string) => void;
  zone: string;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  fromGuide: boolean;
  onGuide: () => void;
  onSent: (s: InquiryState) => void;
  preview: ReactNode;
}) {
  const [state, action, pending] = useInquiryAction();
  const [showAi, setShowAi] = useState(() => aiServiceIds.has(v.service) || v.extras.some((x) => aiServiceIds.has(x)));
  const aiPicked = v.extras.filter((x) => aiServiceIds.has(x)).length;
  const [errors, clear] = useLiveErrors(state);
  // Editing a field clears its error from the last try.
  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    clear(k);
    setV(k, val);
  };
  const setContact = (k: keyof Contact, val: string) => {
    clear(k);
    setC(k, val);
  };

  useEffect(() => {
    if (state.status === "success") onSent(state);
  }, [state, onSent]);

  const id = (k: string) => `project-${k}`;

  return (
    <form action={action} className="relative space-y-12" noValidate>
      <Common kind="project" zone={zone} />
      {fromGuide && (
        <div className="desk-note">
          <p>
            We wrote this brief from your answers. Check each part, change anything
            that is not right, then send it.
          </p>
          <button type="button" onClick={onGuide} className="mt-2 font-mono text-[13px] font-semibold text-royal underline decoration-gold decoration-2 underline-offset-4">
            Back to the questions
          </button>
        </div>
      )}
      <ErrorSummary state={state} errors={errors} kind="project" />

      <Group title="About you">
        <ContactFields kind="project" c={c} set={setContact} errors={errors} />
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id={id("industry")} label="Industry" error={errors.industry}>
            <select id={id("industry")} name="industry" value={v.industry} onChange={(e) => set("industry", e.target.value)} {...errProps(id("industry"), errors.industry)} className={inputCls}>
              <option value="">Choose one</option>
              {industries.map((i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </Field>
          <Field id={id("sector")} label="Type of organization" error={errors.sector}>
            <select id={id("sector")} name="sector" value={v.sector} onChange={(e) => set("sector", e.target.value)} {...errProps(id("sector"), errors.sector)} className={inputCls}>
              <option value="">Choose one</option>
              {sectors.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>
      </Group>

      <Group title="What you need">
        <Field id={id("service")} label="Main service" error={errors.service}>
          <select id={id("service")} name="service" value={v.service} onChange={(e) => set("service", e.target.value)} {...errProps(id("service"), errors.service)} className={inputCls}>
            <option value="">Choose a service</option>
            {serviceGroups.map((g) => (
              <optgroup key={g} label={g}>
                {serviceTypes
                  .filter((s) => s.group === g)
                  .map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <div>
          <p className="flex items-baseline justify-between text-[15px] font-medium">
            Also interested in
            <span className="font-mono text-[11px] font-normal text-ink/65">Optional</span>
          </p>
          <div className="mt-3 space-y-5">
            {plainGroups.map((g) => (
              <div key={g.title}>
                <p className="desk-chip-group">{g.title}</p>
                <Chips
                  name="extras"
                  label={`Also interested in: ${g.title}`}
                  options={g.options.filter((s) => s.id !== v.service)}
                  values={v.extras}
                  onToggle={(x) => toggle("extras", x)}
                  max={EXTRA_MAX}
                  noInputs
                />
              </div>
            ))}
            <div>
              <button
                type="button"
                aria-expanded={showAi}
                aria-controls={id("ai-extras")}
                onClick={() => setShowAi((o) => !o)}
                className="desk-chip-toggle"
              >
                {showAi ? "Hide the AI services" : `Show the ${aiTotal} AI services`}
                {aiPicked > 0 && <span className="desk-chip-count">{aiPicked} chosen</span>}
              </button>
              {showAi && (
                <div id={id("ai-extras")} className="swap mt-4 space-y-4">
                  {aiGroups.map((g) => (
                    <div key={g.title}>
                      <p className="desk-chip-group">{g.title}</p>
                      <Chips
                        name="extras"
                        label={`Also interested in: ${g.title}`}
                        options={g.options.filter((s) => s.id !== v.service)}
                        values={v.extras}
                        onToggle={(x) => toggle("extras", x)}
                        max={EXTRA_MAX}
                        noInputs
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            {v.extras
              .filter((x) => x !== v.service)
              .map((x) => (
                <input key={x} type="hidden" name="extras" value={x} />
              ))}
          </div>
        </div>
      </Group>

      <Group title="Size and budget" intro="Rough answers are fine. They help us suggest the right scope from the start.">
        <div className="grid gap-6 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <Field id={id("users")} label="People who will use it" optional>
            <select id={id("users")} name="users" value={v.users} onChange={(e) => set("users", e.target.value)} className={inputCls}>
              <option value="">Choose one</option>
              {teamSizes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field id={id("budget")} label="Budget" optional>
            <div className="grid grid-cols-[6.75rem_minmax(0,1fr)] gap-2">
              <select
                aria-label="Currency"
                value={currency}
                onChange={(e) => {
                  const next = e.target.value as Currency;
                  setCurrency(next);
                  if (v.budget && !budgetOpen.includes(v.budget)) set("budget", "");
                }}
                className={inputCls}
              >
                {currencies.map((x) => (
                  <option key={x} value={x}>{x}</option>
                ))}
              </select>
              <select id={id("budget")} name="budget" value={v.budget} onChange={(e) => set("budget", e.target.value)} className={inputCls}>
                <option value="">Choose a range</option>
                {budgetRanges[currency].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
                {budgetOpen.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </Field>
        </div>
      </Group>

      <Group title="How you want to work">
        <Cards id={id("engagement")} name="engagement" label="How you want to work" hideLegend options={engagements} value={v.engagement} onChange={(x) => set("engagement", x as Values["engagement"])} error={errors.engagement} />
        {v.engagement === "hire" && (
          <div className="swap grid gap-6 rounded-2xl bg-sand/50 p-5 sm:grid-cols-[0.45fr_1fr]">
            <Field id={id("devCount")} label="How many developers?">
              <select id={id("devCount")} name="devCount" value={v.devCount} onChange={(e) => set("devCount", e.target.value)} className={inputCls}>
                <option value="">Choose one</option>
                {devCounts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </Field>
            <div>
              <p className="text-[15px] font-medium">Expertise they need</p>
              <div className="mt-3">
                <Chips name="expertise" label="Expertise they need" options={expertise.map((x) => ({ id: x, label: x }))} values={v.expertise} onToggle={(x) => toggle("expertise", x)} />
              </div>
            </div>
          </div>
        )}
        {v.engagement === "small" && (
          <div className="swap rounded-2xl bg-sand/50 p-5">
            <Field id={id("smallKind")} label="What kind of task is it?">
              <select id={id("smallKind")} name="smallKind" value={v.smallKind} onChange={(e) => set("smallKind", e.target.value)} className={inputCls}>
                <option value="">Choose one</option>
                {smallKinds.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </Field>
          </div>
        )}
      </Group>

      <Group title="When you want to start">
        <Cards id={id("priority")} name="priority" label="When you want to start" hideLegend cols={4} options={priorities} value={v.priority} onChange={(x) => set("priority", x as Values["priority"])} error={errors.priority} />
        <Field id={id("priorityNote")} label="A date or reason we should know about" optional>
          <input id={id("priorityNote")} name="priorityNote" placeholder="For example: go live before the audit in March" value={v.priorityNote} onChange={(e) => set("priorityNote", e.target.value)} className={inputCls} />
        </Field>
      </Group>

      <Group title="Your idea" intro="What should work differently when this is done? A few sentences are plenty.">
        <Field id={id("description")} label="Describe what you want built" error={errors.description}>
          <textarea
            id={id("description")}
            name="description"
            rows={7}
            value={v.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="For example: we run sales and stock in spreadsheets and want one system, with invoices sent from it and a dashboard for the owners."
            {...errProps(id("description"), errors.description)}
            className={inputCls}
          />
        </Field>
        <input type="hidden" name="guide" value={JSON.stringify(v.guide)} />
      </Group>

      <Group title="How we should reply">
        <Pills id={id("contactPref")} name="contactPref" label="The way you prefer" optional options={contactPrefs} value={v.contactPref} onChange={(x) => set("contactPref", x)} />
        <label className="desk-check">
          <input type="checkbox" name="nda" value="yes" checked={v.nda} onChange={(e) => set("nda", e.target.checked)} />
          <span>
            <span className="block font-medium text-ink">Send me an NDA first</span>
            <span className="block text-sm leading-6 text-ink/65">We sign a non-disclosure agreement before you share anything confidential.</span>
          </span>
        </label>
      </Group>

      {preview}
      <SubmitRow pending={pending} label="Seal and send" />
    </form>
  );
}
