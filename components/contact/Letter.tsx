"use client";

import type { ReactNode } from "react";
import Seal from "@/components/contact/Seal";
import type { LetterData } from "@/components/contact/types";
import { describeCallTime, prefLabel, severityOf } from "@/lib/inquiry/describe";
import { describeEngagement, label, phraseOf, priorities, type Values } from "@/lib/inquiry/options";

const KEEP = /^(Odoo|Android|API|AI|ERP|iOS|CRM|HR|WhatsApp|Microsoft)\b/;
const lowerFirst = (s: string) => (KEEP.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
// How a service reads inside a sentence: "We would like help with ...".
const PHRASE: Record<string, string> = {
  erp: "a complete ERP solution",
  "cross-platform": "an iOS or cross-platform app",
  "web-dev": "a website or web application",
  other: "something we have not pinned down yet",
};
const serviceText = (id: string) => PHRASE[id] ?? phraseOf(id) ?? lowerFirst(label(id));
const and = (xs: string[]) =>
  xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;

function Blank({ children }: { children: ReactNode }) {
  return <span className="letter-blank">{children}</span>;
}

function Facts({ rows }: { rows: [string, string][] }) {
  const filled = rows.filter(([, v]) => v);
  if (!filled.length) return null;
  return (
    <dl className="letter-facts">
      {filled.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function ProjectBody({ p, name, company }: { p: Partial<Values>; name: string; company: string }) {
  const service = p.service ? serviceText(p.service) : "";
  const extras = (p.extras ?? []).map(serviceText);
  const pr = priorities.find((x) => x.id === p.priority);
  const start = pr ? `${pr.hint}${p.priorityNote ? `. ${p.priorityNote}` : ""}` : p.priorityNote ?? "";
  const work =
    p.engagement
      ? describeEngagement({
          engagement: p.engagement,
          devCount: p.devCount ?? "",
          expertise: p.expertise ?? [],
          smallKind: p.smallKind ?? "",
        })
      : "";
  return (
    <>
      <p>Dear Vrajrani team,</p>
      <p>
        I am {name || <Blank>your name</Blank>}
        {company ? `, writing for ${company}` : ""}. We would like help with{" "}
        {service || <Blank>the service you need</Blank>}
        {extras.length ? `, and we are also interested in ${and(extras)}` : ""}.
      </p>
      {p.description?.replace(/^I need help with:[^\n]*\n?/, "").trim() ? (
        <blockquote className="letter-quote">{p.description.replace(/^I need help with:[^\n]*\n?/, "").trim()}</blockquote>
      ) : (
        <p>
          <Blank>your idea, in your own words</Blank>
        </p>
      )}
      <Facts
        rows={[
          ["Business", [p.industry, p.sector].filter(Boolean).join(", ")],
          ["Way of working", work],
          ["Start", start],
          ["People using it", p.users ?? ""],
          ["Budget", p.budget ?? ""],
          ["Reply by", prefLabel(p.contactPref ?? "")],
        ]}
      />
      {p.nda && <p>Please send us an NDA before we share the details.</p>}
    </>
  );
}

function CallBody({ d }: { d: LetterData }) {
  const c = d.call;
  const type = c.type === "whatsapp" ? "WhatsApp call" : c.type ? lowerFirst(prefLabel(c.type)) : "";
  const time = c.days.length || c.window
    ? describeCallTime({ callDays: c.days, callWindow: c.window, timezone: d.zone })
    : "";
  return (
    <>
      <p>Dear Vrajrani team,</p>
      <p>
        I would like a free 30-minute {type || <Blank>call</Blank>} about{" "}
        {c.topic ? serviceText(c.topic) : <Blank>the topic</Blank>}.
      </p>
      <p>{time ? `These times suit me: ${time}.` : <Blank>the days and times that suit you</Blank>}</p>
      {c.note && <blockquote className="letter-quote">{c.note}</blockquote>}
      {c.nda && <p>Please send an NDA before the call.</p>}
    </>
  );
}

const severityLine: Record<string, string> = {
  down: "Work has stopped on our side.",
  broken: "Something important is broken.",
  minor: "We have a small problem or a question.",
};

function SupportBody({ d }: { d: LetterData }) {
  const s = d.support;
  return (
    <>
      <p>Dear Vrajrani support,</p>
      <p>
        {severityLine[s.severity] ?? <Blank>How serious it is.</Blank>} It concerns{" "}
        {s.system ? lowerFirst(s.system) : <Blank>the system</Blank>}.
        {s.client === "yes" ? " We already work with you." : s.client === "no" ? " We have not worked with you before." : ""}
      </p>
      {s.text ? (
        <blockquote className="letter-quote">{s.text}</blockquote>
      ) : (
        <p>
          <Blank>what happens, and since when</Blank>
        </p>
      )}
      {s.pref && <p>Please reach me by {s.pref === "whatsapp" ? "WhatsApp" : lowerFirst(prefLabel(s.pref))}.</p>}
      {severityOf(s.severity)?.id === "down" && <p>We will also try to call you, as work has stopped.</p>}
    </>
  );
}

export default function Letter({
  data,
  dateMs,
  sealed,
  className = "",
}: {
  data: LetterData;
  dateMs: number;
  sealed?: string | null;
  className?: string;
}) {
  const c = data.contact;
  const date = dateMs
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        ...(data.zone ? { timeZone: data.zone } : {}),
      }).format(new Date(dateMs))
    : "";
  return (
    <article className={`letter ${sealed ? "is-sealed" : ""} ${className}`}>
      <header className="letter-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-mark.webp" alt="" width={128} height={128} className="letter-logo" loading="lazy" />
        <p className="letter-brand">
          <span className="brand-gold">VRAJRANI</span> <span className="brand-gold-small">SOLUTIONS</span>
        </p>
        <p className="letter-meta">
          <span>{date || " "}</span>
          <span>{sealed ? `Ref. ${sealed}` : "Reference given when sent"}</span>
        </p>
      </header>
      <div className="letter-body">
        {data.kind === "project" && (
          <ProjectBody p={data.project} name={c.name} company={c.company} />
        )}
        {data.kind === "call" && <CallBody d={data} />}
        {data.kind === "support" && <SupportBody d={data} />}
        <p className="letter-sign">Kind regards,</p>
        <p className="letter-name">{c.name || <Blank>Your name</Blank>}</p>
        <p className="letter-contact">
          {c.email || <Blank>email</Blank>}
          {c.phone ? <span>{c.phone}</span> : null}
        </p>
      </div>
      <div className="letter-seal">
        {sealed ? <Seal reference={sealed} className="letter-wax" /> : <span className="letter-seal-empty">Sealed when sent</span>}
      </div>
    </article>
  );
}
