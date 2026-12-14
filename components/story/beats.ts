/* The words of the story, shared by the desktop film and the phone pictures. */

export type Cta =
  | { kind: "link"; href: string; label: string }
  | { kind: "ask"; service: string; label: string };

export type Beat = { chapter: string; title: string; text: string; cta: Cta };

export const intro: Beat = {
  chapter: "Behind the website",
  title: "A good website is only the front door.",
  text: "Behind it, your business needs one system that runs everything. Let us open it.",
  cta: { kind: "link", href: "/services", label: "See every service" },
};

export const erpBeats: Beat[] = [
  {
    chapter: "The system",
    title: "Step inside a business that runs as one.",
    text: "This is your ERP: sales, stock, accounts, production and people on one screen, built on Odoo and set up around how you work.",
    cta: { kind: "link", href: "/odoo", label: "Explore Odoo" },
  },
  {
    chapter: "Sales",
    title: "One order, and every department moves.",
    text: "A quotation becomes a delivery and then an invoice. Stock and accounts update by themselves, with nothing typed twice.",
    cta: { kind: "link", href: "/services", label: "See every service" },
  },
  {
    chapter: "Connection",
    title: "When one route fails, we take another.",
    text: "This bank has no open API, so we switch to a payment gateway connector and test it end to end. We choose the route that fits your business.",
    cta: { kind: "ask", service: "api-integration", label: "Connect my systems" },
  },
  {
    chapter: "Automation",
    title: "From there, it runs on its own.",
    text: "Automation and AI match the payment, mark the invoice paid and send the customer a receipt. A person is alerted only when something looks wrong.",
    cta: { kind: "ask", service: "ai-workflow-automation", label: "Automate my work" },
  },
  {
    chapter: "Mobile",
    title: "The same system, in your pocket.",
    text: "Android and web apps show you, your team and your customers the same live information, wherever they are.",
    cta: { kind: "ask", service: "android", label: "Plan my app" },
  },
  {
    chapter: "Everything",
    title: "One system, connected to everything.",
    text: "Website, apps, payments, banking, messaging and AI, all joined to the same core. We build it, connect it and keep it running.",
    cta: { kind: "link", href: "/services", label: "See every service" },
  },
];

export const reign: Beat = {
  chapter: "Reign",
  title: "Reign with intelligence.",
  text: "Every system connected and every corner of the business in view: ERP, Odoo, AI and apps, working as one.",
  cta: { kind: "link", href: "/odoo", label: "Explore Odoo" },
};

export const shutdown: Beat = {
  chapter: "Shut down",
  title: "Close the laptop. It keeps running.",
  text: "Your business does not stop when you do. Tell us where you want to start, and we will plan the route together.",
  cta: { kind: "link", href: "/contact", label: "Start the conversation" },
};

/* The story in three acts. Every step keeps its own words and button; the
   steps of an act share one card, so the story reads as three slides. */
export type Step = Beat & { label: string };
export type Act = { chapter: string; emblem: "door" | "orbit" | "crown"; steps: Step[] };

export const acts: Act[] = [
  {
    chapter: "The front door",
    emblem: "door",
    steps: [
      { ...intro, label: "Website" },
      { ...erpBeats[0], label: "Your ERP" },
    ],
  },
  {
    chapter: "The system at work",
    emblem: "orbit",
    steps: [
      { ...erpBeats[1], label: "Sales" },
      { ...erpBeats[2], label: "Payments" },
      { ...erpBeats[3], label: "Automation" },
      { ...erpBeats[4], label: "Mobile" },
      { ...erpBeats[5], label: "Connected" },
    ],
  },
  {
    chapter: "Reign",
    emblem: "crown",
    steps: [
      { ...reign, label: "The world" },
      { ...shutdown, label: "Close" },
    ],
  },
];
