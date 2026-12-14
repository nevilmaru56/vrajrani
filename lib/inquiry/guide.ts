import { odooApps } from "@/lib/odoo-apps";
import {
  expertise,
  devCounts,
  industries,
  label,
  sectors,
  type Values,
} from "@/lib/inquiry/options";

export type Answers = Record<string, string | string[]>;

type Opt = { id: string; label: string; hint?: string; services?: string[] };

export type Field = {
  id: string;
  label: string;
  type: "text" | "email" | "tel" | "select";
  required?: boolean;
  options?: string[];
  autoComplete?: string;
};

export type Step = {
  id: string;
  category: number; // index into categories
  title: string;
  hint?: string;
  kind: "single" | "multi" | "text" | "fields";
  options?: Opt[];
  optional?: boolean;
  fields?: Field[];
};

export const categories = [
  "What you need",
  "The details",
  "Team and timing",
  "About you",
];

const area: Opt[] = [
  { id: "odoo", label: "Odoo", hint: "Set up, move, upgrade, customize, train or support" },
  { id: "erp", label: "A complete ERP", hint: "One system for sales, stock, purchasing and accounts" },
  { id: "ai", label: "AI", hint: "Assistants, documents, automation, sync and reports" },
  { id: "app", label: "An app or website", hint: "Android, iOS, web" },
  { id: "connect", label: "Connect my systems", hint: "Integrations, connectors and APIs" },
  { id: "unsure", label: "I am not sure yet", hint: "Tell us the goal and we will suggest the way" },
];

const odooNeeds: Opt[] = [
  { id: "odoo-consulting", label: "Advice before I choose or start with Odoo" },
  { id: "odoo-implementation", label: "Set up Odoo for my business" },
  { id: "odoo-migration", label: "Move from another system to Odoo" },
  { id: "odoo-upgrade", label: "Upgrade to a newer Odoo version" },
  { id: "odoo-customization", label: "Customize Odoo or add features" },
  { id: "odoo-community", label: "Use Odoo Community and make it fit" },
  { id: "odoo-connectors", label: "Connect Odoo to other tools" },
  { id: "odoo-reporting", label: "Reports and dashboards" },
  { id: "odoo-training", label: "Train my team" },
  { id: "odoo-support", label: "Ongoing support and maintenance" },
];

/* Each answer points to one of the AI services on the AI page. */
const aiKinds: Opt[] = [
  { id: "ask", label: "Answer questions from our ERP data", services: ["odoo-ai-assistant"] },
  { id: "docs", label: "Read bills, invoices and other documents", services: ["invoice-and-bill-reading"] },
  { id: "reports", label: "Reports, dashboards and error checks", services: ["ai-reports-dashboards-errors"] },
  { id: "forecast", label: "Forecast demand and stock", services: ["demand-forecasting"] },
  { id: "flow", label: "Automate a repeated workflow end to end", services: ["ai-workflow-automation"] },
  { id: "sync", label: "Keep Amazon, eBay, Microsoft Dynamics or Foodics in sync", services: ["ai-connectors"] },
  { id: "chat", label: "A chat assistant for customers on our website or WhatsApp", services: ["website-chatbot", "whatsapp-assistant"] },
  { id: "know", label: "Answers from our own documents and policies", services: ["company-knowledge-assistant"] },
  { id: "connect", label: "Connect Claude, ChatGPT or Gemini to our own tools", services: ["ai-tool-connectors"] },
  { id: "unsure", label: "Not sure yet: show us where AI pays off", services: ["ai-strategy-workshop"] },
];

const platforms: Opt[] = [
  { id: "android", label: "Android app", services: ["android"] },
  { id: "ios", label: "iOS app", services: ["cross-platform"] },
  { id: "web", label: "Website", services: ["web-dev"] },
  { id: "webapp", label: "Web application or portal", services: ["web-dev"] },
];

const appFeatures: Opt[] = [
  { id: "login", label: "User accounts and login" },
  { id: "payments", label: "Payments" },
  { id: "maps", label: "Maps and location" },
  { id: "notify", label: "Push notifications" },
  { id: "offline", label: "Works offline" },
  { id: "admin", label: "Admin panel" },
  { id: "erp", label: "Connects to Odoo or another ERP" },
];

const connectKinds: Opt[] = [
  { id: "two", label: "Connect two systems" },
  { id: "pay", label: "A payment or shipping service" },
  { id: "msg", label: "WhatsApp, SMS or email" },
  { id: "sync", label: "Keep data in sync both ways" },
  { id: "api", label: "Build an API for my own product" },
];

const unsureGoals: Opt[] = [
  { id: "time", label: "Save time on routine work", services: ["ai-workflow-automation"] },
  { id: "one", label: "Run the business from one system", services: ["erp"] },
  { id: "online", label: "Sell or serve customers online", services: ["web-dev"] },
  { id: "odoo", label: "Get more out of the Odoo I have", services: ["odoo-consulting"] },
  { id: "other", label: "Something else", services: ["other"] },
];

const single = (list: string[]): Opt[] => list.map((l) => ({ id: l, label: l }));

export function stepsFor(a: Answers): Step[] {
  const steps: Step[] = [
    {
      id: "area",
      category: 0,
      title: "What do you need help with?",
      hint: "Pick the closest match. You can refine it on the next questions.",
      kind: "single",
      options: area,
    },
  ];

  const ar = a.area as string | undefined;
  const needs = (a.odooNeeds as string[] | undefined) ?? [];

  if (ar === "odoo") {
    steps.push({
      id: "odooNeeds",
      category: 1,
      title: "What would you like us to do with Odoo?",
      hint: "Choose all that apply.",
      kind: "multi",
      options: odooNeeds,
    });
    steps.push({
      id: "odooApps",
      category: 1,
      title: "Which Odoo apps are involved?",
      hint: "Choose any you already know about. You can skip this.",
      kind: "multi",
      optional: true,
      options: odooApps.map((o) => ({ id: o.name, label: o.name })),
    });
    if (needs.includes("odoo-upgrade")) {
      steps.push({
        id: "odooVersion",
        category: 1,
        title: "Which Odoo version do you use now?",
        kind: "single",
        options: single(["Odoo 14 or older", "Odoo 15", "Odoo 16", "Odoo 17", "Odoo 18", "Not sure"]),
      });
      steps.push({
        id: "odooEdition",
        category: 1,
        title: "Community or Enterprise?",
        kind: "single",
        options: single(["Community", "Enterprise", "Not sure"]),
      });
    }
    if (needs.includes("odoo-migration")) {
      steps.push({
        id: "fromSystem",
        category: 1,
        title: "What are you moving from?",
        kind: "single",
        options: single([
          "Another ERP",
          "Accounting software such as Tally",
          "Spreadsheets",
          "A custom-built system",
          "Not sure",
        ]),
      });
    }
  } else if (ar === "erp") {
    steps.push({
      id: "erpAreas",
      category: 1,
      title: "Which parts of the business should it cover?",
      hint: "Choose all that apply.",
      kind: "multi",
      options: single([
        "Sales and CRM",
        "Purchasing",
        "Inventory",
        "Manufacturing",
        "Accounting",
        "HR and payroll",
        "Projects and timesheets",
        "Website or eCommerce",
      ]),
    });
    steps.push({
      id: "erpNow",
      category: 1,
      title: "What do you use today?",
      kind: "single",
      options: single(["Spreadsheets", "Basic accounting software", "An older ERP", "Nothing yet"]),
    });
  } else if (ar === "ai") {
    steps.push({
      id: "aiKinds",
      category: 1,
      title: "What should the AI do?",
      hint: "Choose all that apply.",
      kind: "multi",
      options: aiKinds,
    });
    steps.push({
      id: "aiData",
      category: 1,
      title: "Where does the information live today?",
      kind: "single",
      options: single(["In Odoo or another ERP", "In spreadsheets", "On my website or app", "In several places", "Not sure"]),
    });
  } else if (ar === "app") {
    steps.push({
      id: "appPlatforms",
      category: 1,
      title: "What should we build?",
      hint: "Choose all that apply.",
      kind: "multi",
      options: platforms,
    });
    steps.push({
      id: "appFeatures",
      category: 1,
      title: "Which features matter?",
      hint: "You can skip this.",
      kind: "multi",
      optional: true,
      options: appFeatures,
    });
    steps.push({
      id: "appStage",
      category: 1,
      title: "Where are you with it?",
      kind: "single",
      options: single(["Just an idea", "I have a design or notes", "I have an app that needs work"]),
    });
  } else if (ar === "connect") {
    steps.push({
      id: "connectKinds",
      category: 1,
      title: "What kind of connection do you need?",
      hint: "Choose all that apply.",
      kind: "multi",
      options: connectKinds,
    });
    steps.push({
      id: "connectSystems",
      category: 1,
      title: "Which systems or tools are involved?",
      hint: "For example Odoo, Shopify, a payment gateway or your own software.",
      kind: "text",
      optional: true,
    });
  } else if (ar === "unsure") {
    steps.push({
      id: "unsureGoal",
      category: 1,
      title: "What would you like to achieve?",
      kind: "single",
      options: unsureGoals,
    });
  }

  steps.push({
    id: "extra",
    category: 1,
    title: "Anything else we should know?",
    hint: "A few sentences are plenty. You can skip this.",
    kind: "text",
    optional: true,
  });

  steps.push({
    id: "engagement",
    category: 2,
    title: "How would you like to work with us?",
    kind: "single",
    options: [
      { id: "project", label: "A project", hint: "A defined piece of work, such as a new system or app" },
      { id: "hire", label: "Hire developers", hint: "Developers who work on your product for a period" },
      { id: "small", label: "A small task", hint: "One piece of work, such as an upgrade, connector or report" },
    ],
  });
  if (a.engagement === "hire") {
    steps.push({
      id: "devCount",
      category: 2,
      title: "How many developers do you need?",
      kind: "single",
      options: single(devCounts),
    });
    steps.push({
      id: "expertise",
      category: 2,
      title: "What expertise do they need?",
      hint: "Choose all that apply.",
      kind: "multi",
      options: single(expertise),
    });
  }
  steps.push({
    id: "priority",
    category: 2,
    title: "How soon do you want to start?",
    kind: "single",
    options: [
      { id: "urgent", label: "Urgent", hint: "Within a week" },
      { id: "high", label: "High", hint: "Within a month" },
      { id: "normal", label: "Normal", hint: "In one to three months" },
      { id: "flexible", label: "Flexible", hint: "Just exploring" },
    ],
  });
  steps.push({
    id: "priorityNote",
    category: 2,
    title: "Is there a date or reason we should know about?",
    hint: "For example a deadline or an audit. You can skip this.",
    kind: "text",
    optional: true,
  });

  steps.push({
    id: "about",
    category: 3,
    title: "Tell us about you",
    hint: "We use this only to reply to your request.",
    kind: "fields",
    fields: [
      { id: "name", label: "Your name", type: "text", required: true, autoComplete: "name" },
      { id: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
      { id: "phone", label: "Mobile number", type: "tel", required: true, autoComplete: "tel" },
      { id: "company", label: "Company (optional)", type: "text", autoComplete: "organization" },
      { id: "industry", label: "Industry", type: "select", required: true, options: industries },
      { id: "sector", label: "Type of organization", type: "select", required: true, options: sectors },
    ],
  });

  return steps;
}

const asList = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v : v ? [v] : [];

const pick = (list: Opt[], ids: string[]) =>
  list.filter((o) => ids.includes(o.id));

export function compile(a: Answers): Partial<Values> {
  const ar = a.area as string | undefined;
  let services: string[] = [];
  const lines: string[] = [];

  if (ar === "odoo") {
    services = asList(a.odooNeeds);
    const apps = asList(a.odooApps);
    if (apps.length) lines.push(`Odoo apps involved: ${apps.join(", ")}.`);
    if (a.odooVersion) {
      lines.push(
        `Current Odoo version: ${a.odooVersion}${a.odooEdition ? ` (${a.odooEdition})` : ""}.`,
      );
    }
    if (a.fromSystem) lines.push(`Moving from: ${a.fromSystem}.`);
  } else if (ar === "erp") {
    services = ["erp"];
    const parts = asList(a.erpAreas);
    if (parts.length) lines.push(`Areas to cover: ${parts.join(", ")}.`);
    if (a.erpNow) lines.push(`Today they use: ${a.erpNow}.`);
  } else if (ar === "ai") {
    const kinds = pick(aiKinds, asList(a.aiKinds));
    services = kinds.flatMap((k) => k.services ?? []);
    const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
    if (kinds.length) lines.push(`The AI should: ${kinds.map((k) => lower(k.label)).join("; ")}.`);
    if (a.aiData) lines.push(`Information lives: ${String(a.aiData).toLowerCase()}.`);
  } else if (ar === "app") {
    const picked = pick(platforms, asList(a.appPlatforms));
    services = picked.flatMap((p) => p.services ?? []);
    if (picked.length) lines.push(`To build: ${picked.map((p) => p.label).join(", ")}.`);
    const feats = pick(appFeatures, asList(a.appFeatures));
    if (feats.length) lines.push(`Features: ${feats.map((f) => f.label.toLowerCase()).join(", ")}.`);
    if (a.appStage) lines.push(`Stage: ${String(a.appStage).toLowerCase()}.`);
  } else if (ar === "connect") {
    services = ["api-integration"];
    const kinds = pick(connectKinds, asList(a.connectKinds));
    if (kinds.length) lines.push(`Connection needed: ${kinds.map((k) => k.label.toLowerCase()).join("; ")}.`);
    if (a.connectSystems) lines.push(`Systems involved: ${a.connectSystems}.`);
  } else if (ar === "unsure") {
    const goal = unsureGoals.find((g) => g.id === a.unsureGoal);
    services = goal?.services ?? ["other"];
    if (goal) lines.push(`Goal: ${goal.label.toLowerCase()}.`);
  }

  services = [...new Set(services)];
  if (services.length === 0) services = ["other"];

  if (a.extra) lines.push(String(a.extra));

  const smallFromOdoo: Record<string, string> = {
    "odoo-upgrade": "Upgrade to a newer Odoo version",
    "odoo-migration": "Move data into Odoo",
    "odoo-connectors": "Build or fix a connector",
    "odoo-reporting": "A report or dashboard",
    "odoo-community": "Customize Odoo Community",
    "odoo-training": "A training session",
    "odoo-customization": "Fix a bug or adjust a module",
  };
  const smallKind =
    a.engagement === "small"
      ? (services.map((s) => smallFromOdoo[s]).find(Boolean) ?? "Something else")
      : "";

  const intro = `I need help with: ${services.map(label).join("; ")}.`;

  const steps = stepsFor(a);
  const guide: Values["guide"] = [];
  for (const s of steps) {
    const raw = a[s.id];
    if (s.kind === "fields") continue;
    const list = asList(raw);
    if (!list.length) continue;
    const text = list
      .map((id) => s.options?.find((o) => o.id === id)?.label ?? id)
      .join(", ");
    guide.push({ q: s.title, a: text });
  }

  return {
    name: String(a.name ?? ""),
    email: String(a.email ?? ""),
    phone: String(a.phone ?? ""),
    company: String(a.company ?? ""),
    industry: String(a.industry ?? ""),
    sector: String(a.sector ?? ""),
    service: services[0],
    extras: services.slice(1),
    engagement: (a.engagement as Values["engagement"]) ?? "",
    devCount: String(a.devCount ?? ""),
    expertise: asList(a.expertise),
    smallKind,
    priority: (a.priority as Values["priority"]) ?? "",
    priorityNote: String(a.priorityNote ?? ""),
    description: [intro, ...lines].join("\n"),
    guide,
  };
}
