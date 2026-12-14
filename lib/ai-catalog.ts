// The names of the AI areas and services, in the order they appear.
// The AI page, the contact form and the links across the site all read them
// from here, so a name changed here changes everywhere. What each service does
// is written in lib/ai-services.ts.

export type AiCatalogService = {
  id: string;
  title: string;
  // How the service reads inside a sentence, when the title alone does not:
  // "We would like help with an Odoo AI assistant."
  phrase?: string;
};

export type AiCatalogArea = {
  id: string;
  title: string;
  // The short name on the orbit, in the area bar and in the contact form.
  planet: string;
  services: AiCatalogService[];
};

export const aiCatalog: AiCatalogArea[] = [
  {
    id: "erp",
    title: "AI inside your ERP",
    planet: "Your ERP",
    services: [
      { id: "odoo-ai-assistant", title: "Odoo AI assistant", phrase: "an Odoo AI assistant" },
      { id: "invoice-and-bill-reading", title: "Invoice and bill reading" },
      { id: "smart-bank-reconciliation", title: "Smart bank reconciliation" },
      { id: "demand-forecasting", title: "Demand forecasting" },
      { id: "crm-lead-scoring", title: "CRM lead scoring" },
      { id: "ai-reports-dashboards-errors", title: "AI reports, dashboards and errors", phrase: "AI reports, dashboards and error checks" },
    ],
  },
  {
    id: "automation",
    title: "Work that runs itself",
    planet: "Automation",
    services: [
      { id: "ai-workflow-automation", title: "AI workflow automation" },
      { id: "ai-connectors", title: "AI connectors and sync", phrase: "AI connectors to keep our platforms in sync" },
      { id: "inbox-assistant", title: "Inbox assistant", phrase: "an inbox assistant" },
      { id: "document-processing", title: "Document processing" },
      { id: "back-office-agents", title: "AI agents for the back office", phrase: "AI agents for our back office" },
    ],
  },
  {
    id: "customers",
    title: "AI that talks to your customers",
    planet: "Customers",
    services: [
      { id: "website-chatbot", title: "Website chatbot", phrase: "a website chatbot" },
      { id: "whatsapp-assistant", title: "WhatsApp assistant", phrase: "a WhatsApp assistant" },
      { id: "voice-ai", title: "Voice AI for phone calls" },
      { id: "helpdesk-ai", title: "Helpdesk AI" },
      { id: "multilingual-content", title: "Multilingual content" },
    ],
  },
  {
    id: "data",
    title: "Data and insight",
    planet: "Data",
    services: [
      { id: "company-knowledge-assistant", title: "Company knowledge assistant", phrase: "a company knowledge assistant" },
      { id: "ai-data-analysis", title: "AI data analysis" },
      { id: "computer-vision", title: "Computer vision" },
      { id: "hr-assistant", title: "HR assistant", phrase: "an HR assistant" },
    ],
  },
  {
    id: "strategy",
    title: "Strategy, build and training",
    planet: "Strategy",
    services: [
      { id: "ai-strategy-workshop", title: "AI strategy workshop", phrase: "an AI strategy workshop" },
      { id: "custom-ai-features", title: "Custom AI features in apps", phrase: "custom AI features in our apps" },
      { id: "ai-tool-connectors", title: "Connectors for your AI", phrase: "connectors between our AI and our own tools" },
      { id: "private-ai", title: "Private AI on your servers", phrase: "private AI on our own servers" },
      { id: "ai-training", title: "AI training for teams", phrase: "AI training for our team" },
      { id: "ai-governance", title: "AI governance and data protection" },
    ],
  },
];

export const aiServiceCount = aiCatalog.reduce((n, a) => n + a.services.length, 0);
