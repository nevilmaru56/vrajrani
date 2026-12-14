"use server";

import { randomInt } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import {
  allBudgets,
  callTypes,
  contactPrefs,
  devCounts,
  engagements,
  expertise,
  industries,
  kinds,
  priorities,
  sectors,
  serviceTypes,
  severities,
  smallKinds,
  supportSystems,
  teamSizes,
  type EngagementId,
  type Kind,
  type PriorityId,
  type SeverityId,
  type Values,
} from "@/lib/inquiry/options";
import { callWindows, partsIn, validZone } from "@/lib/office-time";
import { aiConfigured } from "@/lib/server/ai";
import { kvPersistent } from "@/lib/server/kv";
import { newId, saveLead, type Lead } from "@/lib/server/leads";
import { checkSubmitLimits } from "@/lib/server/limits";
import { customerReceipt, mailConfigured, ownerEmail, ownerNew, sendMail } from "@/lib/server/mail";
import { handleLead } from "@/lib/server/process";
import { office, site } from "@/lib/site";

export type InquiryState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<string, string>>;
  ref?: string;
  kind?: Kind;
  // When the request arrived, so the page shows the same reply time as the email.
  sentAt?: string;
  emailed?: boolean;
  demo?: boolean;
  // True when a first AI estimate will follow the consultant's review.
  ai?: boolean;
};

const serviceIds = serviceTypes.map((s) => s.id);
const REF_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const pad = (n: number) => String(n).padStart(2, "0");

/* A short reference that is easy to read out on the phone, such as VR-261210-K7QM. */
function makeRef(now: Date) {
  const p = partsIn(now, office.timeZone);
  let code = "";
  for (let i = 0; i < 4; i++) code += REF_CHARS[randomInt(REF_CHARS.length)];
  return `VR-${String(p.y).slice(2)}${pad(p.mo)}${pad(p.d)}-${code}`;
}

function validDays(raw: string[]) {
  const now = Date.now();
  return [...new Set(raw)]
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .filter((d) => {
      const t = Date.parse(`${d}T12:00:00Z`);
      return Number.isFinite(t) && t > now - 2 * 86_400_000 && t < now + 45 * 86_400_000;
    })
    .slice(0, 3);
}

export async function submitInquiry(
  _prev: InquiryState,
  formData: FormData,
): Promise<InquiryState> {
  const text = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const list = (k: string, allowed: string[]) =>
    formData.getAll(k).map(String).filter((x) => allowed.includes(x));
  const oneOf = (k: string, allowed: readonly string[], max = 80) => {
    const x = text(k, max);
    return allowed.includes(x) ? x : "";
  };

  // Bots tend to fill the hidden field, or send the form far faster than a person can.
  const started = Number(formData.get("t"));
  if (text("website", 100) || !started || Date.now() - started < 3000) {
    return { status: "success", message: "Thank you. We will be in touch.", kind: "project", ref: "", sentAt: new Date().toISOString() };
  }

  let guide: Values["guide"] = [];
  try {
    const raw = JSON.parse(String(formData.get("guide") ?? "[]"));
    if (Array.isArray(raw)) {
      guide = raw.slice(0, 40).map((g) => ({
        q: String(g?.q ?? "").slice(0, 200),
        a: String(g?.a ?? "").slice(0, 400),
      }));
    }
  } catch {
    guide = [];
  }

  const kind = (oneOf("kind", kinds.map((k) => k.id)) || "project") as Kind;
  const zone = text("timezone", 64);

  const v: Values = {
    kind,
    name: text("name", 120),
    email: text("email", 200),
    phone: text("phone", 30),
    company: text("company", 150),
    industry: text("industry", 80),
    sector: text("sector", 80),
    service: text("service", 40),
    extras: list("extras", serviceIds).slice(0, 8),
    engagement: text("engagement", 10) as EngagementId | "",
    devCount: text("devCount", 20),
    expertise: list("expertise", expertise),
    smallKind: text("smallKind", 80),
    priority: text("priority", 10) as PriorityId | "",
    priorityNote: text("priorityNote", 300),
    description: text("description", 4000),
    guide,
    users: oneOf("users", teamSizes),
    budget: oneOf("budget", allBudgets),
    contactPref: oneOf("contactPref", contactPrefs.map((c) => c.id)),
    nda: formData.get("nda") === "yes",
    timezone: validZone(zone) ? zone : "",
    callDays: validDays(formData.getAll("callDays").map(String)),
    callWindow: oneOf("callWindow", callWindows.map((w) => w.id)),
    system: oneOf("system", supportSystems),
    severity: oneOf("severity", severities.map((s) => s.id)) as SeverityId | "",
    client: (oneOf("client", ["yes", "no"]) as Values["client"]) || "",
  };

  const errors: NonNullable<InquiryState["errors"]> = {};
  if (v.name.length < 2) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.email = "Enter a valid email address.";
  if (!/^[+\d][\d\s().-]{6,19}$/.test(v.phone)) errors.phone = "Enter a mobile number with the country code, for example +91 98765 43210.";
  if (v.industry && !industries.includes(v.industry)) v.industry = "";
  if (v.sector && !sectors.includes(v.sector)) v.sector = "";

  if (kind === "project") {
    if (!industries.includes(v.industry)) errors.industry = "Choose your industry.";
    if (!sectors.includes(v.sector)) errors.sector = "Choose your sector.";
    if (!serviceIds.includes(v.service)) errors.service = "Choose a type of service.";
    if (!engagements.some((e) => e.id === v.engagement)) errors.engagement = "Choose how you want to work.";
    if (!priorities.some((p) => p.id === v.priority)) errors.priority = "Choose a priority.";
    if (v.description.length < 20) errors.description = "Tell us a little more (at least 20 characters).";
    if (!devCounts.includes(v.devCount)) v.devCount = "";
    if (!smallKinds.includes(v.smallKind)) v.smallKind = "";
    if (v.engagement !== "hire") {
      v.devCount = "";
      v.expertise = [];
    }
    if (v.engagement !== "small") v.smallKind = "";
    v.extras = v.extras.filter((x) => x !== v.service);
    v.callDays = [];
    v.callWindow = "";
    v.system = "";
    v.severity = "";
    v.client = "";
  } else {
    v.engagement = "";
    v.devCount = "";
    v.expertise = [];
    v.smallKind = "";
    v.extras = [];
    v.users = kind === "call" ? v.users : "";
    v.budget = "";
    v.guide = [];
  }

  if (kind === "call") {
    if (!serviceIds.includes(v.service)) errors.service = "Choose what the call is about.";
    if (!callTypes.some((c) => c.id === v.contactPref)) errors.contactPref = "Choose how you would like to talk.";
    if (!v.callDays.length) errors.callDays = "Choose at least one day.";
    if (!v.callWindow) errors.callWindow = "Choose a time of day.";
    v.priority = "normal";
    v.priorityNote = "";
    v.system = "";
    v.severity = "";
    v.client = "";
    v.description = v.description.slice(0, 1500);
  }

  if (kind === "support") {
    if (!v.system) errors.system = "Choose the system that needs help.";
    const sev = severities.find((s) => s.id === v.severity);
    if (!sev) errors.severity = "Tell us how serious it is.";
    if (v.description.length < 20) errors.description = "Describe what happens (at least 20 characters).";
    v.priority = (sev?.priority ?? "normal") as PriorityId;
    v.service = v.system.startsWith("Odoo") ? "odoo-support" : "other";
    v.callDays = [];
    v.callWindow = "";
    v.nda = false;
  }

  if (Object.keys(errors).length) {
    return { status: "error", errors, message: "Please check the highlighted fields." };
  }

  if (!mailConfigured() && process.env.NODE_ENV === "production") {
    return {
      status: "error",
      message: `The form is not available right now. Please email us at ${site.email}.`,
    };
  }
  if (process.env.NODE_ENV === "production" && !kvPersistent) {
    console.warn("[inquiry] Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN so limits and the queue work.");
  }

  const hdrs = await headers();
  const ip = (hdrs.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (!(await checkSubmitLimits(ip, v.email))) {
    return {
      status: "error",
      message: `You have sent several requests already. Please wait a while, or email us at ${site.email}.`,
    };
  }

  const now = new Date();
  const lead: Lead = {
    id: newId(),
    ref: makeRef(now),
    createdAt: now.toISOString(),
    values: v,
    status: "new",
  };
  await saveLead(lead);

  // AI estimates are only for projects. Calls and support go straight to a person.
  const ai = kind === "project" && aiConfigured();
  const to = ownerEmail();
  const owner = ownerNew(
    lead,
    kind !== "project"
      ? ""
      : ai
        ? "A draft is being prepared. You will get it in a separate email."
        : "Not set up, so no draft was made.",
  );
  const customer = customerReceipt(lead, ai);

  const [ownerOk, customerOk] = await Promise.all([
    sendMail({ to, ...owner, replyTo: v.email }),
    sendMail({ to: v.email, ...customer, replyTo: to }),
  ]);

  if (mailConfigured() && !ownerOk) {
    return {
      status: "error",
      message: `Your request could not be sent. Please try again or email us at ${site.email}.`,
    };
  }

  if (ai) after(() => handleLead(lead.id));

  const demo = !mailConfigured();
  return {
    status: "success",
    kind,
    ref: lead.ref,
    sentAt: lead.createdAt,
    emailed: customerOk,
    demo,
    ai,
    message: demo
      ? "Demo mode: the emails were printed in the server console. Add RESEND_API_KEY to send real emails."
      : `Thank you, ${v.name}. Your reference is ${lead.ref}.${customerOk ? ` We emailed a copy to ${v.email}.` : ""}`,
  };
}
