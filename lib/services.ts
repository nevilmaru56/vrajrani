import type { ServiceIconName } from "@/components/icons";
import { aiServiceCount } from "@/lib/ai-catalog";

// Service content. Edit the text here and both the home page and /odoo update.
export type Service = {
  id: string;
  title: string;
  line: string;
  points: [string, string, string];
  icon: ServiceIconName;
  note?: string;
  tile: string;
  // A page that goes deeper into this service.
  more?: { href: string; label: string };
};

export const odooServices: Service[] = [
  {
    id: "consulting",
    title: "Odoo consulting",
    line: "Independent advice before you commit to Odoo.",
    points: [
      "Process review with a fit and gap analysis",
      "App selection, Community or Enterprise, and hosting options",
      "A phased roadmap with a realistic budget and timeline",
    ],
    icon: "chat",
    tile: "bg-royal text-gold-light",
  },
  {
    id: "implementation",
    title: "Implementation",
    line: "Odoo set up around the way your teams already work.",
    points: [
      "Workshops, configuration, users and access rights",
      "Master data import and test cycles with your own team",
      "Go-live support and a close watch on the first weeks",
    ],
    icon: "erp",
    tile: "bg-peacock text-cream",
  },
  {
    id: "migration",
    title: "Migration to Odoo",
    line: "Move from your old system without losing your history.",
    points: [
      "Data audit and cleanup of customers, products, stock and balances",
      "Legacy ERPs, accounting tools and spreadsheets as sources",
      "Trial runs and reconciliation before the final cut-over",
    ],
    icon: "api",
    tile: "gold-grad text-ink",
  },
  {
    id: "upgrades",
    title: "Version upgrades",
    line: "Bring your Odoo up to a release that is still supported.",
    points: [
      "Assessment of modules, data and custom code before any change",
      "Major version jumps and moves between Community and Enterprise",
      "Customizations refactored and tested ahead of go-live",
    ],
    icon: "code",
    tile: "bg-charcoal text-gold-light",
  },
  {
    id: "customization",
    title: "Customization",
    line: "Custom features where standard Odoo falls short.",
    points: [
      "Custom modules, reports and printed documents",
      "Automated workflows, approvals and notifications",
      "Built on standard features so future upgrades stay simple",
    ],
    icon: "code",
    tile: "bg-royal text-gold-light",
  },
  {
    id: "integrations",
    title: "Connectors and integrations",
    line: "Connect Odoo to the tools you already use.",
    points: [
      "Ready connectors for stores, payments, shipping and messaging",
      "Custom connectors when no ready one fits",
      "APIs and webhooks for third-party and in-house systems",
    ],
    icon: "plug",
    tile: "bg-peacock text-cream",
  },
  {
    id: "reporting",
    title: "Reporting and dashboards",
    line: "Numbers your team can read at a glance.",
    points: [
      "Custom PDF and Excel reports, and printed documents",
      "KPI dashboards for sales, stock, accounts and projects",
      "Scheduled reports sent by email",
    ],
    note: "Scoped and quoted separately from the Odoo setup",
    icon: "chart",
    tile: "bg-royal text-gold-light",
  },
  {
    id: "community",
    title: "Odoo Community, made to fit",
    line: "Use the free edition and still get the features you need.",
    points: [
      "Community setup with the modules your business needs",
      "Customization and open-source add-ons, chosen with care",
      "Reports and dashboards added on top, with no license fees",
    ],
    icon: "code",
    tile: "bg-peacock text-cream",
  },
  {
    id: "training",
    title: "Training",
    line: "Teach each team the part of Odoo it actually uses.",
    points: [
      "Role-based sessions on your own data and processes",
      "Administrator and train-the-trainer programs",
      "Written guides to help new joiners get started",
    ],
    icon: "cap",
    tile: "gold-grad text-ink",
  },
  {
    id: "support",
    title: "Support and maintenance",
    line: "A dependable team once you are live.",
    points: [
      "Issue tracking with clear priorities and updates",
      "Performance checks, backups and security updates",
      "Small improvements and refresher training as you grow",
    ],
    icon: "chat",
    tile: "bg-charcoal text-gold-light",
  },
];

// Grouping used on the /odoo page.
export const odooGroups = [
  {
    title: "Plan and set up",
    text: "Decide what you need, then get it running.",
    ids: ["consulting", "implementation"],
  },
  {
    title: "Move and upgrade",
    text: "Bring your data and your system forward safely.",
    ids: ["migration", "upgrades"],
  },
  {
    title: "Extend and connect",
    text: "Fit Odoo to your process and your other tools.",
    ids: ["customization", "community", "integrations", "reporting"],
  },
  {
    title: "Learn and run",
    text: "Keep your team confident and your system healthy.",
    ids: ["training", "support"],
  },
];

export const otherServices: Service[] = [
  {
    id: "erp",
    title: "Complete ERP solutions",
    line: "Sales, stock, purchasing, accounts and HR in one system.",
    points: [
      "Process design across every department",
      "Modules for finance, inventory, manufacturing and HR",
      "Reports that show one shared set of numbers",
    ],
    icon: "erp",
    tile: "bg-royal text-gold-light",
  },
  {
    id: "ai",
    title: "AI solutions",
    line: "Practical AI that removes routine work.",
    points: [
      "Assistants for customer and internal questions",
      "Document reading and automatic data entry",
      "Forecasts, reports and dashboards for faster decisions",
    ],
    icon: "ai",
    tile: "bg-peacock text-cream",
    more: { href: "/ai", label: `Explore all ${aiServiceCount} AI services` },
  },
  {
    id: "ai-flows",
    title: "AI automation flows",
    line: "Routine steps that run on their own, with a person in charge.",
    points: [
      "Orders, invoices and emails handled automatically",
      "AI that reads, sorts and answers, then hands over when unsure",
      "Odoo, Amazon, eBay, Microsoft Dynamics, Foodics and WhatsApp kept in sync",
    ],
    icon: "flow",
    tile: "gold-grad text-ink",
    more: { href: "/ai#area-automation", label: "See the automation services" },
  },
  {
    id: "android",
    title: "Android app development",
    line: "Apps your customers and field teams enjoy using.",
    points: [
      "Native Android apps and Play Store publishing",
      "Offline use, notifications, maps and payments",
      "Connected to Odoo or your own back end",
    ],
    icon: "phone",
    tile: "bg-royal text-gold-light",
  },
  {
    id: "web-apps",
    title: "Web and cross-platform apps",
    line: "Fast websites and apps for every screen.",
    points: [
      "One codebase for iOS, Android and the web",
      "Websites built for speed and search visibility",
      "Customer portals and internal dashboards",
    ],
    icon: "code",
    tile: "bg-peacock text-cream",
  },
  {
    id: "api",
    title: "API integration",
    line: "Data that moves between systems on its own.",
    points: [
      "Connections between ERP, CRM, payment and messaging tools",
      "Secure, monitored data flows with clear error alerts",
      "Documentation your team can maintain",
    ],
    icon: "api",
    tile: "bg-charcoal text-gold-light",
  },
];
