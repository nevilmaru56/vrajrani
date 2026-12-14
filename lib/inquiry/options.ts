// Everything the inquiry form offers. The service list combines the services on
// this site with the common service lines of Odoo partners and software firms.
// The AI services come from lib/ai-catalog.ts, grouped by area.
import { aiCatalog } from "@/lib/ai-catalog";

export type ServiceType = { id: string; label: string; group: string; phrase?: string };

const aiGroup = (planet: string) => `AI: ${planet}`;
const aiTypes: ServiceType[] = aiCatalog.flatMap((a) =>
  a.services.map((s) => ({ id: s.id, label: s.title, group: aiGroup(a.planet), phrase: s.phrase })),
);
export const aiServiceIds = new Set(aiTypes.map((s) => s.id));

export const serviceTypes: ServiceType[] = [
  { id: "odoo-consulting", label: "Odoo consulting and fit analysis", group: "Odoo" },
  { id: "odoo-implementation", label: "Odoo implementation", group: "Odoo" },
  { id: "odoo-migration", label: "Migration to Odoo from another system", group: "Odoo" },
  { id: "odoo-upgrade", label: "Odoo version upgrade", group: "Odoo" },
  { id: "odoo-customization", label: "Odoo customization and custom modules", group: "Odoo" },
  { id: "odoo-community", label: "Odoo Community setup and customization", group: "Odoo" },
  { id: "odoo-connectors", label: "Odoo connectors and integrations", group: "Odoo" },
  { id: "odoo-reporting", label: "Odoo reporting and dashboards", group: "Odoo" },
  { id: "odoo-training", label: "Odoo training", group: "Odoo" },
  { id: "odoo-support", label: "Odoo support and maintenance", group: "Odoo" },
  { id: "erp", label: "Complete ERP solution", group: "Software" },
  ...aiTypes,
  { id: "android", label: "Android app development", group: "Apps and web" },
  { id: "cross-platform", label: "iOS and cross-platform app", group: "Apps and web" },
  { id: "web-dev", label: "Website or web application", group: "Apps and web" },
  { id: "api-integration", label: "API integration", group: "Apps and web" },
  { id: "ai-solution", label: "AI, not sure which service yet", group: "Other", phrase: "an AI solution" },
  { id: "other", label: "Something else, or not sure yet", group: "Other" },
];

export const serviceGroups = ["Odoo", "Software", ...aiCatalog.map((a) => aiGroup(a.planet)), "Apps and web", "Other"];

export const label = (id: string) =>
  serviceTypes.find((s) => s.id === id)?.label ?? id;

/* How a service reads inside a sentence, if its label alone does not. */
export const phraseOf = (id: string) => serviceTypes.find((s) => s.id === id)?.phrase;

// Which inquiry service belongs to each service card on the page.
export const serviceForCard: Record<string, string> = {
  consulting: "odoo-consulting",
  implementation: "odoo-implementation",
  migration: "odoo-migration",
  upgrades: "odoo-upgrade",
  customization: "odoo-customization",
  community: "odoo-community",
  integrations: "odoo-connectors",
  reporting: "odoo-reporting",
  training: "odoo-training",
  support: "odoo-support",
  erp: "erp",
  ai: "ai-solution",
  "ai-flows": "ai-workflow-automation",
  android: "android",
  "web-apps": "cross-platform",
  api: "api-integration",
};

export const engagements = [
  {
    id: "project",
    label: "A project",
    hint: "A defined piece of work with a start and an end, such as a new system or app.",
  },
  {
    id: "hire",
    label: "Hire developers",
    hint: "One or more developers who work on your product for a period of time.",
  },
  {
    id: "small",
    label: "A small task",
    hint: "A single piece of work, such as an upgrade, a connector or a report.",
  },
] as const;

export type EngagementId = (typeof engagements)[number]["id"];

export const smallKinds = [
  "Upgrade to a newer Odoo version",
  "Move data into Odoo",
  "Build or fix a connector",
  "A report or dashboard",
  "Customize Odoo Community",
  "Fix a bug or adjust a module",
  "A training session",
  "Something else",
];

export const devCounts = ["1", "2", "3 to 5", "6 or more", "Not sure yet"];

export const expertise = [
  "Odoo developer (Python and XML)",
  "Odoo functional consultant",
  "Web developer (React or Next.js)",
  "Android developer",
  "Cross-platform developer (Flutter or React Native)",
  "AI and automation engineer",
  "Integration and API developer",
  "QA tester",
  "DevOps",
];

export const priorities = [
  { id: "urgent", label: "Urgent", hint: "Start within a week" },
  { id: "high", label: "High", hint: "Start within a month" },
  { id: "normal", label: "Normal", hint: "Start within one to three months" },
  { id: "flexible", label: "Flexible", hint: "Just exploring for now" },
] as const;

export type PriorityId = (typeof priorities)[number]["id"];

export const industries = [
  "Manufacturing",
  "Retail and eCommerce",
  "Wholesale and distribution",
  "Professional services",
  "Accounting and finance",
  "Healthcare",
  "Education",
  "Logistics and transport",
  "Construction and real estate",
  "Hospitality and food",
  "Agriculture",
  "Technology and software",
  "Other",
];

export const sectors = [
  "Startup",
  "Small or medium business",
  "Large company",
  "Government or public sector",
  "Non-profit",
  "Education or research",
  "Individual or freelancer",
];

/* The three doors on the contact page. Each one asks only what it needs. */
export const kinds = [
  { id: "project", label: "Start a project", hint: "Scope, a first estimate, then a proposal" },
  { id: "call", label: "Book a call", hint: "30 minutes with a consultant, free" },
  { id: "support", label: "Get support", hint: "For a system that is already running" },
] as const;

export type Kind = (typeof kinds)[number]["id"];

export const teamSizes = [
  "1 to 5 people",
  "6 to 20 people",
  "21 to 50 people",
  "51 to 200 people",
  "More than 200 people",
  "Not sure yet",
];

export const currencies = ["INR", "EUR", "USD", "GBP"] as const;
export type Currency = (typeof currencies)[number];

export const budgetRanges: Record<Currency, string[]> = {
  INR: ["Under \u20b92 lakh", "\u20b92 to 5 lakh", "\u20b95 to 15 lakh", "\u20b915 to 50 lakh", "More than \u20b950 lakh"],
  EUR: ["Under \u20ac5,000", "\u20ac5,000 to \u20ac15,000", "\u20ac15,000 to \u20ac50,000", "\u20ac50,000 to \u20ac150,000", "More than \u20ac150,000"],
  USD: ["Under $5,000", "$5,000 to $15,000", "$15,000 to $50,000", "$50,000 to $150,000", "More than $150,000"],
  GBP: ["Under \u00a35,000", "\u00a35,000 to \u00a315,000", "\u00a315,000 to \u00a350,000", "\u00a350,000 to \u00a3150,000", "More than \u00a3150,000"],
};

export const budgetOpen = ["Not sure yet", "I would rather discuss it"];

export const allBudgets = [...Object.values(budgetRanges).flat(), ...budgetOpen];

/* A sensible first currency for the budget field, from the visitor's time zone. */
export function currencyFor(timeZone: string): Currency {
  if (timeZone === "Asia/Kolkata" || timeZone === "Asia/Calcutta") return "INR";
  if (timeZone === "Europe/London" || timeZone === "Europe/Belfast") return "GBP";
  if (timeZone.startsWith("Europe/")) return "EUR";
  return "USD";
}

export const contactPrefs = [
  { id: "email", label: "Email" },
  { id: "phone", label: "Phone call" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "video", label: "Video call" },
] as const;

export const callTypes = contactPrefs.filter((c) => c.id !== "email");

export const severities = [
  { id: "down", label: "Work has stopped", hint: "The system is down or people cannot work", priority: "urgent" },
  { id: "broken", label: "Something important is broken", hint: "A key process fails, but work goes on", priority: "high" },
  { id: "minor", label: "A small problem or a question", hint: "It can wait a little", priority: "normal" },
] as const;

export type SeverityId = (typeof severities)[number]["id"];

export const supportSystems = [
  "Odoo 18 or newer",
  "Odoo 17",
  "Odoo 16",
  "Odoo 15 or older",
  "Odoo, not sure which version",
  "An app or website",
  "Another system",
];

export type Values = {
  kind: Kind;
  name: string;
  email: string;
  phone: string;
  company: string;
  industry: string;
  sector: string;
  service: string;
  extras: string[];
  engagement: EngagementId | "";
  devCount: string;
  expertise: string[];
  smallKind: string;
  priority: PriorityId | "";
  priorityNote: string;
  description: string;
  guide: { q: string; a: string }[];
  // Project details
  users: string;
  budget: string;
  contactPref: string;
  nda: boolean;
  // The visitor's own time zone, so replies and calls fit their clock
  timezone: string;
  // Call requests
  callDays: string[];
  callWindow: string;
  // Support requests
  system: string;
  severity: SeverityId | "";
  client: "" | "yes" | "no";
};

export const emptyValues: Values = {
  kind: "project",
  name: "",
  email: "",
  phone: "",
  company: "",
  industry: "",
  sector: "",
  service: "",
  extras: [],
  engagement: "",
  devCount: "",
  expertise: [],
  smallKind: "",
  priority: "",
  priorityNote: "",
  description: "",
  guide: [],
  users: "",
  budget: "",
  contactPref: "",
  nda: false,
  timezone: "",
  callDays: [],
  callWindow: "",
  system: "",
  severity: "",
  client: "",
};

export function describeEngagement(v: Pick<Values, "engagement" | "devCount" | "expertise" | "smallKind">) {
  if (v.engagement === "project") return "A project";
  if (v.engagement === "hire") {
    const parts = ["Hire developers"];
    if (v.devCount) parts.push(`${v.devCount} developer${v.devCount === "1" ? "" : "s"}`);
    if (v.expertise.length) parts.push(`expertise: ${v.expertise.join(", ")}`);
    return parts.join(", ");
  }
  if (v.engagement === "small") {
    return v.smallKind ? `A small task: ${v.smallKind}` : "A small task";
  }
  return "Not given";
}
