import { describeCallTime, prefLabel, replyBy, severityOf, whenText } from "@/lib/inquiry/describe";
import { describeEngagement, label, priorities } from "@/lib/inquiry/options";
import type { Estimate, Lead } from "@/lib/server/leads";
import { site } from "@/lib/site";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const nl = (s: string) => esc(s).replace(/\n/g, "<br>");

/* Where new requests go: CONTACT_TO_EMAIL if set, otherwise the company email
   in lib/site.ts. */
export const ownerEmail = () => process.env.CONTACT_TO_EMAIL || site.email;

export const mailConfigured = () => Boolean(process.env.RESEND_API_KEY);

type Attachment = { filename: string; content: string };

export async function sendMail(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: Attachment[];
}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[mail] Not configured. Would send "${opts.subject}" to ${opts.to}\n${opts.text}\n`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? `${site.name} <onboarding@resend.dev>`,
        to: [opts.to],
        reply_to: opts.replyTo,
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
        attachments: opts.attachments,
      }),
    });
    if (!res.ok) throw new Error(`Resend responded with ${res.status}`);
    return true;
  } catch (error) {
    console.error("[mail] Sending failed:", error);
    return false;
  }
}

const shell = (body: string) => `<div style="font-family:Arial,Helvetica,sans-serif;color:#181c22;max-width:620px;line-height:1.6">
<div style="border-top:4px solid #c8962e;padding-top:14px"><strong style="font-size:18px;letter-spacing:.08em">VRAJRANI</strong> <span style="color:#a67a1f;font-size:11px;letter-spacing:.3em">SOLUTIONS</span></div>
${body}
<p style="color:#5b6168;font-size:12px;margin-top:28px">${esc(site.name)} | ${esc(site.email)} | ${esc(site.phone)}</p></div>`;

export function summaryRows(lead: Lead): [string, string][] {
  const v = lead.values;
  const p = priorities.find((x) => x.id === v.priority);
  const rows: [string, string][] = [
    ["Reference", lead.ref ?? lead.id],
    ["Name", v.name],
    ["Email", v.email],
    ["Mobile", v.phone],
    ["Company", v.company || "not given"],
  ];
  if (v.timezone) rows.push(["Their time zone", v.timezone]);
  if (v.kind === "call") {
    rows.push(
      ["About", label(v.service)],
      ["Call by", prefLabel(v.contactPref) || "not given"],
      ["Preferred time", describeCallTime(v) || "not given"],
    );
    if (v.industry) rows.push(["Industry", v.industry]);
    if (v.nda) rows.push(["NDA", "Asked for an NDA before sharing details"]);
    return rows;
  }
  if (v.kind === "support") {
    const sev = severityOf(v.severity);
    rows.push(
      ["System", v.system],
      ["How serious", sev ? `${sev.label} (${sev.hint})` : "not given"],
      ["Existing client", v.client === "yes" ? "Yes" : v.client === "no" ? "No" : "not given"],
      ["Reach them by", prefLabel(v.contactPref) || "not given"],
    );
    return rows;
  }
  rows.push(
    ["Industry", v.industry],
    ["Type of organization", v.sector],
    ["Service", label(v.service)],
    ["Also interested in", v.extras.map(label).join(", ") || "none"],
    ["Way of working", describeEngagement(v)],
    ["Priority", p ? `${p.label} (${p.hint})` : "not given"],
    ["Priority note", v.priorityNote || "none"],
    ["People who will use it", v.users || "not given"],
    ["Budget", v.budget || "not given"],
    ["Prefers", prefLabel(v.contactPref) || "not given"],
    ["NDA", v.nda ? "Asked for an NDA before sharing details" : "not asked"],
  );
  return rows;
}

const table = (rows: [string, string][]) =>
  `<table style="border-collapse:collapse;width:100%;font-size:14px">${rows
    .map(
      ([k, val]) =>
        `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;color:#5b6168;width:34%;vertical-align:top">${esc(k)}</td><td style="padding:6px 10px;border-bottom:1px solid #eee">${esc(val)}</td></tr>`,
    )
    .join("")}</table>`;

const rowsText = (rows: [string, string][]) => rows.map(([k, v]) => `${k}: ${v}`).join("\n");

const kindName = { project: "request", call: "call request", support: "support request" } as const;

/* What happens next, in the customer's own time zone. Shared with the page. */
export function nextStepText(lead: Lead, aiPlanned: boolean) {
  const v = lead.values;
  const when = whenText(replyBy(new Date(lead.createdAt), v), v.timezone);
  if (v.kind === "call") {
    return `We will confirm a time for your ${prefLabel(v.contactPref).toLowerCase() || "call"} by ${when}. If none of your times suit us, we will suggest the nearest one.`;
  }
  if (v.kind === "support") {
    const urgent = v.severity === "down"
      ? ` Because work has stopped, please also call or WhatsApp us on ${site.phone} during office hours.`
      : "";
    return `A consultant will contact you by ${when}.${urgent}`;
  }
  return `A consultant will read your request and reply personally by ${when}.${
    aiPlanned ? " After that review, you will also get a first estimate with a short PDF proposal." : ""
  } Then we agree on a free 30-minute call to confirm the scope.`;
}

/* 1. Sent to the customer right away: a copy of what they filled in. */
export function customerReceipt(lead: Lead, aiPlanned: boolean) {
  const rows = summaryRows(lead).map(([k, val]): [string, string] => [k === "Their time zone" ? "Your time zone" : k, val]);
  const next = nextStepText(lead, aiPlanned);
  const v = lead.values;
  const ref = lead.ref ?? "";
  const what = kindName[v.kind];
  const desc = v.description
    ? `<p style="margin-top:16px"><strong>${v.kind === "support" ? "What happens" : "Your message"}</strong><br>${nl(v.description)}</p>`
    : "";
  return {
    subject: `We received your ${what}${ref ? ` (${ref})` : ""}`,
    html: shell(`<p>Hello ${esc(v.name)},</p>
<p>Thank you for contacting ${esc(site.name)}. Your reference is <strong>${esc(ref)}</strong>. Here is a copy of what you sent us.</p>
${table(rows)}
${desc}
<p><strong>What happens next</strong><br>${esc(next)}</p>
<p>If anything above is wrong, just reply to this email and mention your reference.</p>`),
    text: `Hello ${v.name},\n\nThank you for contacting ${site.name}. Your reference is ${ref}. Here is a copy of what you sent us.\n\n${rowsText(rows)}\n\n${v.description ? `Your message:\n${v.description}\n\n` : ""}What happens next: ${next}\n\nIf anything above is wrong, just reply to this email and mention your reference.`,
  };
}

/* 2. Sent to you for every inquiry. */
export function ownerNew(lead: Lead, ai: string) {
  const v = lead.values;
  const rows = summaryRows(lead);
  const ref = lead.ref ?? lead.id;
  const guide = v.guide.length
    ? `<p><strong>Guided answers</strong></p><ul>${v.guide.map((g) => `<li>${esc(g.q)} <em>${esc(g.a)}</em></li>`).join("")}</ul>`
    : "";
  const sev = severityOf(v.severity);
  const subject =
    v.kind === "call"
      ? `Call request: ${v.name} | ${label(v.service)} | ${ref}`
      : v.kind === "support"
        ? `Support, ${sev?.label.toLowerCase() ?? "no severity"}: ${v.name} | ${v.system} | ${ref}`
        : `New project: ${v.name} | ${label(v.service)} | ${v.priority || "no priority"} | ${ref}`;
  const promise = `<p><strong>Promised reply:</strong> ${esc(whenText(replyBy(new Date(lead.createdAt), v), ""))}</p>`;
  const aiLine = ai ? `<p><strong>AI estimate:</strong> ${esc(ai)}</p>` : "";
  return {
    subject,
    html: shell(`${table(rows)}${v.description ? `<p style="margin-top:16px"><strong>Message</strong><br>${nl(v.description)}</p>` : ""}${guide}${promise}${aiLine}<p>Reply to this email to answer the customer directly.</p>`),
    text: `${rowsText(rows)}\n\n${v.description ? `Message:\n${v.description}\n\n` : ""}${v.guide.map((g) => `- ${g.q} ${g.a}`).join("\n")}\n\nPromised reply: ${whenText(replyBy(new Date(lead.createdAt), v), "")}${ai ? `\nAI estimate: ${ai}` : ""}`,
  };
}

function estimateHtml(e: Estimate) {
  const list = (t: string, items: string[]) =>
    items.length ? `<p><strong>${t}</strong></p><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : "";
  return `<p>${esc(e.summary)}</p>
${list("Our understanding", e.understanding)}
${e.phases.length ? `<p><strong>Suggested approach</strong></p><ul>${e.phases.map((p) => `<li><strong>${esc(p.name)}</strong> (${esc(p.weeks)}): ${esc(p.what)}</li>`).join("")}</ul>` : ""}
${e.team.length ? `<p><strong>Team</strong></p><ul>${e.team.map((t) => `<li>${esc(t.count)} x ${esc(t.role)}: ${esc(t.focus)}</li>`).join("")}</ul>` : ""}
<p><strong>Timeline:</strong> ${esc(e.timeline)}<br><strong>Effort:</strong> ${esc(e.effort)}</p>
${list("Questions that will sharpen this estimate", e.questions)}
<p><strong>Next step:</strong> ${esc(e.nextStep)}</p>`;
}

/* 3. Sent to you when the AI draft is ready, with the link to approve it. */
export function ownerDraft(lead: Lead, approveUrl: string | null) {
  const e = lead.estimate as Estimate;
  const action = approveUrl
    ? `<p><a href="${esc(approveUrl)}" style="background:#c8962e;color:#181c22;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:bold">Review and send to ${esc(lead.values.name)}</a></p>`
    : `<p>Approval links are not set up (APPROVAL_SECRET). To send this estimate, forward the attached PDF to ${esc(lead.values.email)}.</p>`;
  return {
    subject: `AI draft ready: ${lead.values.name} | ${label(lead.values.service)}`,
    html: shell(`<p>An AI draft is ready. Nothing has been sent to the customer yet.</p>${action}<hr style="border:none;border-top:1px solid #eee">${estimateHtml(e)}`),
    text: `AI draft ready for ${lead.values.name}. Nothing has been sent to the customer.\n${approveUrl ?? "Forward the attached PDF to " + lead.values.email}\n\n${e.summary}\nTimeline: ${e.timeline}\nEffort: ${e.effort}`,
  };
}

/* 4. Sent to the customer after you approve it. */
export function customerEstimate(lead: Lead, note: string) {
  const e = lead.estimate as Estimate;
  const v = lead.values;
  return {
    subject: `Your first estimate from ${site.name}`,
    html: shell(`<p>Hello ${esc(v.name)},</p>${note ? `<p>${nl(note)}</p>` : ""}<p>Thank you for your patience. Here is a first estimate based on what you told us. A short PDF proposal is attached.</p>${estimateHtml(e)}<p style="color:#5b6168;font-size:13px">This is an estimate, not a quotation. We will confirm scope and cost together after we speak. Just reply to this email to continue.</p>`),
    text: `Hello ${v.name},\n\n${note ? note + "\n\n" : ""}Here is a first estimate based on what you told us. A PDF proposal is attached.\n\n${e.summary}\nTimeline: ${e.timeline}\nEffort: ${e.effort}\n\nThis is an estimate, not a quotation. Reply to this email to continue.`,
  };
}
