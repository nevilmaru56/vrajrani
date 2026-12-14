// What each AI service does: the details behind every row on the AI page.
// The names and their order are in lib/ai-catalog.ts.
import { aiCatalog, type AiCatalogArea, type AiCatalogService } from "@/lib/ai-catalog";

export { aiServiceCount } from "@/lib/ai-catalog";

export type AiExample = { title: string; text: string };

type ServiceWords = {
  short: string;
  what: string;
  how: string[];
  // One example, or a few when one cannot show the range.
  example?: string;
  examples?: AiExample[];
  get: string[];
  with: string[];
  // When a first version can be ready.
  first: string;
};

type AreaWords = { text: string; outcomes: [string, string, string] };

export type AiService = AiCatalogService & ServiceWords;
export type AiArea = Omit<AiCatalogArea, "services"> & AreaWords & { services: AiService[] };

const areaWords: Record<string, AreaWords> = {
  erp: {
    text: "Your Odoo or ERP learns to read, match, predict and explain. People type less, close the books sooner and see problems before they grow.",
    outcomes: [
      "Bills and invoices enter themselves",
      "Payments match without spreadsheets",
      "Forecasts and warnings you can act on",
    ],
  },
  automation: {
    text: "AI steps into your everyday flows. Emails, documents, approvals and the data between your platforms move on their own, and people handle only the exceptions.",
    outcomes: [
      "Hours of copying and checking removed",
      "Platforms, inboxes and ERP in sync",
      "A person approves what matters",
    ],
  },
  customers: {
    text: "On your website, on WhatsApp and on the phone: quick answers in your customers' own language, with the facts from your own system.",
    outcomes: ["Answers at any hour", "Orders and status without waiting", "A person takes over when needed"],
  },
  data: {
    text: "Your data, documents, cameras and know-how, made searchable and useful for everyone who needs them.",
    outcomes: ["Answers from your own data and files", "Data explained in plain words", "Quality checked by camera"],
  },
  strategy: {
    text: "We find where AI pays off, build it into your own products, run it on your own servers when needed, and train your team to use it safely.",
    outcomes: ["A roadmap with costs and risks", "AI inside your own apps", "Safe, well-governed use"],
  },
};

const serviceWords: Record<string, ServiceWords> = {
  // AI inside your ERP
  "odoo-ai-assistant": {
    short: "Ask your ERP questions in plain language.",
    what: "Ask “Which invoices are overdue this month?” or “How much did we sell in Gujarat last quarter?” and get the answer from your own Odoo data, with the numbers and a link to the records. Each person only sees what they are allowed to see.",
    how: [
      "We connect the assistant to Odoo with read access that follows your user rights.",
      "It turns each question into a safe query, runs it and explains the answer.",
      "Every answer shows where it came from, so anyone can check it.",
      "The questions your team asks most become one-tap shortcuts.",
    ],
    example: "A sales manager asks on her phone which customers have not ordered for 60 days, and gets the list with each customer's last order and value, ready to call.",
    get: [
      "Assistant inside Odoo and on mobile",
      "Access that follows Odoo user rights",
      "A log of questions and answers",
      "Training for your team",
    ],
    with: ["Odoo", "OpenAI", "Claude", "Gemini", "Open-source models"],
    first: "First version as soon as possible",
  },
  "invoice-and-bill-reading": {
    short: "Supplier bills enter Odoo by themselves.",
    what: "Supplier invoices, receipts and purchase orders arrive by email, WhatsApp or scanner. AI reads them, fills in the vendor, items, taxes and totals, checks them against the purchase order, and prepares the draft bill for a person to approve.",
    how: [
      "Documents are collected from a shared inbox, WhatsApp or a folder.",
      "AI reads each one, including GST details and line items.",
      "The draft is matched with the purchase order and the goods received.",
      "Only mismatches go to a person; everything else waits for one click.",
    ],
    example: "A distributor receives hundreds of supplier bills a month as PDFs and phone photos. Each now arrives in Odoo as a checked draft, and the accounts team only opens the ones with a difference.",
    get: [
      "Automatic bill capture into Odoo",
      "Checks against orders and receipts",
      "A review screen for exceptions",
      "A monthly accuracy report",
    ],
    with: ["Odoo", "Gmail", "Outlook", "WhatsApp", "Scanners"],
    first: "First version as soon as possible",
  },
  "smart-bank-reconciliation": {
    short: "Payments matched to invoices automatically.",
    what: "Bank statement lines are matched to the right invoices and bills, even when the reference is missing or a customer pays several invoices at once. Clear cases are reconciled; unclear ones go to a person with a suggestion.",
    how: [
      "Statements come in from the bank feed or a file.",
      "AI matches by amount, name, date and payment habits.",
      "Partial and combined payments are split correctly.",
      "Unclear lines wait in a short list, each with its most likely match.",
    ],
    example: "A trading company that matched UPI and NEFT receipts by hand every evening now starts the morning with most lines reconciled and a short list to check.",
    get: [
      "Matching learned from your own history",
      "Suggestions for unclear payments",
      "A daily reconciliation summary",
      "Works with your current bank setup",
    ],
    with: ["Odoo Accounting", "Bank statement files", "Payment gateways"],
    first: "First version as soon as possible",
  },
  "demand-forecasting": {
    short: "Know what will sell, and order in time.",
    what: "Forecasts for each product and warehouse, based on your sales history, seasons, festivals and open orders. The system suggests reorder quantities, so you hold less dead stock and run out less often.",
    how: [
      "We clean and study your sales and stock history.",
      "Models learn the seasons, festival peaks and trends of each item.",
      "Forecasts feed reorder suggestions in Odoo Inventory.",
      "Every month we compare forecasts with real sales and improve them.",
    ],
    example: "A retailer preparing for Diwali sees, weeks ahead, which items will run short in which store, with purchase suggestions ready to approve.",
    get: [
      "Forecasts per product and location",
      "Reorder suggestions in Odoo",
      "A dashboard of shortage and overstock risks",
      "A monthly accuracy review",
    ],
    with: ["Odoo Inventory", "Odoo Purchase", "Excel", "Python models"],
    first: "First version as soon as possible",
  },
  "crm-lead-scoring": {
    short: "Spend sales time on the leads most likely to buy.",
    what: "Every new lead gets a score based on what your past wins looked like: source, industry, size, behaviour and response speed. AI also drafts the next follow-up, so no warm lead waits.",
    how: [
      "We learn from your won and lost opportunities in Odoo CRM.",
      "Each lead gets a score and the reasons behind it.",
      "AI drafts follow-up emails or WhatsApp messages for review.",
      "Sales managers see where each person should focus.",
    ],
    example: "A manufacturer receiving leads from trade fairs, IndiaMART and its website sees each morning which twenty to call first, with a drafted message for each.",
    get: [
      "Lead scores inside Odoo CRM",
      "Drafted follow-ups",
      "The reasons behind every score",
      "A weekly pipeline summary",
    ],
    with: ["Odoo CRM", "IndiaMART", "Website forms", "WhatsApp", "Email"],
    first: "First version as soon as possible",
  },
  "ai-reports-dashboards-errors": {
    short: "Live dashboards, clear reports and errors caught early.",
    what: "Live dashboards show sales, margins, cash and stock at a glance. Each week or month, AI writes a short report on what changed and why. In the background it checks every new entry for errors, such as a bill entered twice, a wrong price, a missing tax or a failed sync, and tells the right person before it costs you.",
    how: [
      "We connect your sales, accounts, stock and other data.",
      "We build live dashboards around the numbers you run the business by.",
      "Each week or month, AI writes a report on the key changes, in plain words.",
      "AI checks new entries for errors and unusual patterns, and alerts the right person with the reason.",
    ],
    example: "On Monday the owner sees on the dashboard that sales are up 8 percent but margin is down on two product lines. The weekly report explains that a supplier raised prices, and an error alert has already flagged a bill entered twice.",
    get: [
      "Live dashboards for each team",
      "Weekly or monthly written reports",
      "Error checks on every new entry",
      "Alerts by email or WhatsApp, with links to the records",
    ],
    with: ["Odoo", "Tally", "Excel", "Power BI", "Looker Studio"],
    first: "First version as soon as possible",
  },
  // Work that runs itself
  "ai-workflow-automation": {
    short: "Your tools connected, with AI steps in between.",
    what: "We connect email, WhatsApp, Odoo, spreadsheets and your other tools into flows that run by themselves. AI handles the steps that need reading, sorting or writing, and hands over to a person when it is unsure.",
    how: [
      "We map one process from start to finish with your team.",
      "We build the flow and connect every tool it touches.",
      "AI does the reading, sorting and drafting.",
      "Every step is logged, and errors alert a person.",
    ],
    example: "An order arrives by email as a PDF. The flow reads it, creates the sales order in Odoo, checks stock and sends a confirmation on WhatsApp, all within a minute.",
    get: [
      "Working flows for the processes you choose",
      "Monitoring and error alerts",
      "Documentation your team can follow",
      "Changes when your process changes",
    ],
    with: ["n8n", "Make", "Odoo", "WhatsApp", "Gmail", "Google Sheets"],
    first: "First flow as soon as possible",
  },
  "ai-connectors": {
    short: "Amazon, eBay, Microsoft Dynamics, Foodics and your ERP, kept in sync.",
    what: "Most businesses work in more than one system: marketplaces, a point of sale, an older ERP next to Odoo. An AI connector keeps them in sync wherever data has to match, so orders, stock, prices, customers and invoices are the same everywhere and nobody types them twice. AI handles what usually breaks a plain connector: products and records named differently in each system, and syncs that fail without a clear reason.",
    how: [
      "We connect each platform through its official API and agree what moves where: orders, stock, prices, customers and invoices.",
      "AI maps the fields and matches records between the systems, even when names, SKUs or codes differ.",
      "Data syncs in real time or on a schedule you choose, and every change is logged.",
      "When a sync fails or numbers do not match, AI finds the reason, fixes what is safe to fix and alerts a person for the rest.",
    ],
    examples: [
      {
        title: "Amazon and eBay",
        text: "Orders from both marketplaces arrive in Odoo as sales orders within minutes, with the customer, address and tax. When stock changes in Odoo, every listing updates, so nothing is sold twice. Listings named differently on each marketplace are matched to the right product by AI.",
      },
      {
        title: "Microsoft Dynamics 365",
        text: "A group runs Microsoft Dynamics 365 at head office and Odoo in its branches. Customers, products, prices and invoices stay in sync both ways. AI maps the fields between the two systems and flags records that do not match, so finance closes the month from one set of numbers.",
      },
      {
        title: "Foodics",
        text: "A restaurant chain sells through Foodics in every outlet. Each sale flows into Odoo accounting and inventory, and AI links every menu item to its recipe, so ingredients are deducted as dishes are sold and the purchase list is ready when stock runs low.",
      },
    ],
    get: [
      "Two-way sync between your platforms",
      "Products and customers matched across systems",
      "A sync log you can check at any time",
      "Alerts with the reason when a sync fails",
    ],
    with: [
      "Amazon",
      "eBay",
      "Microsoft Dynamics 365",
      "Foodics",
      "Shopify",
      "WooCommerce",
      "Odoo",
      "Any system with an API",
    ],
    first: "First connector as soon as possible",
  },
  "inbox-assistant": {
    short: "Emails sorted, answered and turned into tasks.",
    what: "Shared inboxes such as sales@ or accounts@ are sorted by topic and urgency. AI drafts replies from your own information, creates tasks or tickets in Odoo, and flags what needs a person today.",
    how: [
      "We connect your shared inboxes.",
      "AI sorts each email and picks out the request in it.",
      "Replies are drafted for approval, or sent directly for simple cases you choose.",
      "Tasks and tickets appear in Odoo, linked to the right customer.",
    ],
    example: "An accounts inbox receives payment confirmations, statement requests and complaints all mixed together. Now each arrives sorted, confirmations are matched and statements go out automatically.",
    get: [
      "Sorting and priority rules",
      "Drafted replies in your tone",
      "Tasks and tickets in Odoo",
      "A daily summary of what came in",
    ],
    with: ["Gmail", "Outlook", "Odoo Helpdesk", "Odoo Project"],
    first: "First version as soon as possible",
  },
  "document-processing": {
    short: "Contracts, forms and delivery notes read and checked.",
    what: "AI reads documents of any layout, pulls out the fields you need, checks them against your rules and files them in the right place. It works with scans, photos and handwriting, as long as they are readable.",
    how: [
      "We agree which fields matter for each type of document.",
      "AI extracts them and checks dates, totals and required fields.",
      "Results go into Odoo, a database or a spreadsheet.",
      "Doubtful documents wait for a person.",
    ],
    example: "A logistics company turns signed delivery notes, photographed by its drivers, into delivery confirmations in Odoo the same evening.",
    get: [
      "Extraction for your document types",
      "Checks based on your rules",
      "A review list for doubtful cases",
      "A searchable archive",
    ],
    with: ["Odoo Documents", "Google Drive", "SharePoint", "Scanners"],
    first: "First version as soon as possible",
  },
  "back-office-agents": {
    short: "Jobs with several steps done for you, with your approval.",
    what: "AI agents carry out jobs with several steps: preparing a quotation from an enquiry, politely chasing overdue payments, or collecting missing documents from suppliers. Every important action waits for a person's approval.",
    how: [
      "We pick a job that repeats often and follows clear rules.",
      "The agent gets only the tools and rights that job needs.",
      "It works step by step and asks for approval at set points.",
      "Everything it does is logged and can be reviewed.",
    ],
    example: "An agent reads a customer's enquiry, checks prices and stock in Odoo, prepares the quotation and a short email, and waits for the sales manager to approve and send it.",
    get: [
      "An agent for one clearly defined job",
      "Approval steps you control",
      "A full log of its actions",
      "Regular reviews and improvements",
    ],
    with: ["Odoo", "Email", "WhatsApp", "OpenAI", "Claude"],
    first: "First version as soon as possible",
  },
  // AI that talks to your customers
  "website-chatbot": {
    short: "Answers about your products, around the clock.",
    what: "A chat assistant on your website that knows your products, prices, policies and common questions. It answers, collects enquiries and books calls, and hands the conversation to your team when it should.",
    how: [
      "We gather your product information and the questions customers ask.",
      "The assistant answers only from that information.",
      "Enquiries and contact details go straight into Odoo CRM.",
      "Your team sees every chat and can step in at any time.",
    ],
    example: "At 11 at night, a visitor asks whether a machine runs on a 3-phase supply. The assistant answers from the spec sheet and books a call with sales for the next morning.",
    get: [
      "A chat assistant in your brand style",
      "Answers based only on your content",
      "Leads straight into Odoo CRM",
      "A monthly review of the questions asked",
    ],
    with: ["Your website", "Odoo CRM", "OpenAI", "Claude"],
    first: "First version as soon as possible",
  },
  "whatsapp-assistant": {
    short: "Orders, status and answers on WhatsApp.",
    what: "Your customers already use WhatsApp. The assistant answers questions, takes orders, shares order and delivery status from your ERP, and sends invoices and payment links, in English, Hindi and other Indian languages.",
    how: [
      "We set up the WhatsApp Business Platform on your number.",
      "The assistant is connected to Odoo for products, orders and invoices.",
      "Simple requests are handled fully; the rest go to your team.",
      "Your team replies from one shared inbox.",
    ],
    example: "A dealer types “status of order 1042”. The assistant replies with the dispatch date and tracking link, and offers the invoice as a PDF.",
    get: [
      "An assistant on your business number",
      "Order, status and invoice flows",
      "Hand-over to your team",
      "Approved message templates",
    ],
    with: ["WhatsApp Business Platform", "Odoo", "Razorpay"],
    first: "First version as soon as possible",
  },
  "voice-ai": {
    short: "Calls answered, appointments booked, orders taken.",
    what: "A natural-sounding voice assistant answers your phone, understands what the caller needs, and books appointments, takes simple orders or puts the call through. It speaks English, Hindi and other Indian languages.",
    how: [
      "We connect your phone number to the voice assistant.",
      "It answers from your information and follows your call scripts.",
      "Bookings and orders go into Odoo or your calendar.",
      "Harder calls go to a person, together with a written summary.",
    ],
    example: "A clinic's line is busy every morning. The assistant books, moves and confirms appointments, and passes medical questions to the front desk with a summary.",
    get: [
      "A voice assistant on your number",
      "Call summaries and recordings",
      "Bookings in your calendar or Odoo",
      "Hand-over rules you control",
    ],
    with: ["Exotel", "Twilio", "Odoo", "Google Calendar"],
    first: "First version as soon as possible",
  },
  "helpdesk-ai": {
    short: "Support tickets sorted and answered faster.",
    what: "Every ticket is sorted, prioritised and given a suggested answer from your knowledge base and past tickets. Your team answers faster, and the knowledge base grows with every solved case.",
    how: [
      "We connect your helpdesk and your past tickets.",
      "AI sorts each new ticket and finds similar solved ones.",
      "Agents get a drafted answer to check and send.",
      "Solved cases become new knowledge base articles.",
    ],
    example: "A software reseller's support team gets a drafted answer for most tickets and spends its time on the hard ones.",
    get: [
      "Ticket sorting and priorities",
      "Suggested answers",
      "A growing knowledge base",
      "Reports on topics and response times",
    ],
    with: ["Odoo Helpdesk", "Freshdesk", "Zendesk", "Email"],
    first: "First version as soon as possible",
  },
  "multilingual-content": {
    short: "Your products described well, in every language you sell in.",
    what: "AI writes and translates product descriptions, web pages, catalogues and messages in your brand's tone, in English, Hindi, other Indian languages and international ones. A person reviews everything before it goes live.",
    how: [
      "We create a short style guide from your existing content.",
      "AI drafts or translates content in batches.",
      "Your reviewer approves or edits everything in one place.",
      "Approved content is published to your website or Odoo.",
    ],
    example: "A handicraft exporter gets its catalogue of 800 products described in English, German and French, ready for its online shop.",
    get: [
      "A guide to your tone and terms",
      "Content in the languages you need",
      "A review workflow",
      "Publishing to your website or Odoo",
    ],
    with: ["Odoo Website", "Shopify", "WordPress", "Google Sheets"],
    first: "First batch as soon as possible",
  },
  // Data and insight
  "company-knowledge-assistant": {
    short: "Ask your documents, manuals and policies.",
    what: "An assistant that answers questions from your own documents: procedures, manuals, contracts, price lists and policies. Every answer shows its source, and people only see documents they are allowed to read.",
    how: [
      "We collect documents from your drives, folders and Odoo.",
      "They are indexed securely, with your access rights kept.",
      "People ask in a chat, in plain language.",
      "Answers quote and link the source document.",
    ],
    example: "A new service engineer asks how to reset a particular machine model and gets the steps from the right manual, with the page number.",
    get: [
      "An assistant over your documents",
      "Your access rights respected",
      "Sources with every answer",
      "Updates when documents change",
    ],
    with: ["Google Drive", "SharePoint", "Odoo Documents", "Private models"],
    first: "First version as soon as possible",
  },
  "ai-data-analysis": {
    short: "Questions about your data, answered with charts.",
    what: "Ask about sales, purchases or production in plain language and get charts, tables and a short explanation. For planning, models forecast what is likely to happen next and show how sure they are.",
    how: [
      "We connect and tidy your data sources.",
      "We set up a safe space where AI can query them.",
      "You ask questions and get charts with explanations.",
      "Useful questions become saved reports.",
    ],
    example: "A finance head asks which customers are taking longer to pay, and sees the trend, the list of customers and the likely effect on next quarter's cash.",
    get: [
      "Data connected from your systems",
      "Plain-language analysis with charts",
      "Forecasts with confidence ranges",
      "Saved reports for repeated questions",
    ],
    with: ["Odoo", "Tally", "Excel", "Power BI", "Python"],
    first: "First version as soon as possible",
  },
  "computer-vision": {
    short: "Cameras that check quality, count stock and read labels.",
    what: "Cameras and phone photos become a source of data: spotting defects on a production line, counting items on shelves or in trucks, and reading meters, labels and number plates.",
    how: [
      "We study the task on site and choose cameras or phones.",
      "Models are trained on images from your own operation.",
      "Results feed Odoo, dashboards or alarms.",
      "Accuracy is measured and improved over time.",
    ],
    example: "A textile unit photographs fabric rolls at inspection. The system marks likely defects and records them against the batch in Odoo.",
    get: [
      "A model trained on your images",
      "Connection to Odoo or your systems",
      "Alerts and reports",
      "Accuracy monitoring",
    ],
    with: ["IP cameras", "Phones", "Odoo Manufacturing", "Edge devices"],
    first: "Pilot as soon as possible",
  },
  "hr-assistant": {
    short: "Help with hiring, onboarding and policy questions.",
    what: "AI helps your HR team summarise CVs against what a role needs, guides new joiners through onboarding, and answers staff questions about leave, payroll and policies. People always make the hiring decisions.",
    how: [
      "We set clear, fair criteria for each role with you.",
      "AI summarises each CV against those criteria, with reasons.",
      "New joiners get an onboarding assistant.",
      "Staff ask policy questions and get answers with sources.",
    ],
    example: "A growing company with hundreds of applications for each opening gets a short summary of every CV against the role, and HR decides who to call.",
    get: [
      "CV summaries against your criteria",
      "An onboarding assistant",
      "Policy answers for staff",
      "Checks for fair and consistent use",
    ],
    with: ["Odoo Recruitment", "Odoo Employees", "Email", "Private models"],
    first: "First version as soon as possible",
  },
  // Strategy, build and training
  "ai-strategy-workshop": {
    short: "Find where AI pays off first.",
    what: "In a short workshop we look at your processes, data and goals, and find the few places where AI saves the most time or money. You leave with a roadmap: what to do first, what it costs and what could go wrong.",
    how: [
      "A short survey and interviews with key people.",
      "A workshop to map processes and ideas together.",
      "Each idea scored for value, effort and risk.",
      "A roadmap, with the first project ready to start.",
    ],
    example: "A family business unsure where to begin leaves with three ranked projects, starting with bill reading in accounts.",
    get: [
      "A review of processes and data",
      "A ranked list of AI uses",
      "A roadmap with costs and risks",
      "A plan for the first project",
    ],
    with: ["Workshops on site or online"],
    first: "Workshop as soon as possible",
  },
  "ai-tool-connectors": {
    short: "Claude, ChatGPT or Gemini, connected to Odoo, email, files and your data.",
    what: "On its own, an AI only knows what you type into it. A connector gives it safe access to your own tools: it can look up an order in Odoo, read a contract in SharePoint or Google Drive, check a customer in your CRM or prepare an email, with the same permissions as the person asking. We build connectors on open standards such as the Model Context Protocol (MCP), so one connector can serve different AI platforms and you can change models later without starting again.",
    how: [
      "We list the tools and data your AI should reach, and decide what it may only read and what it may change.",
      "We build a connector for each tool, with logins and permissions that follow your team's access rights.",
      "We connect it to your AI platform: Claude, ChatGPT, Gemini or a private model on your own servers.",
      "Every request and action is logged, and anything that changes data waits for a person to approve it.",
    ],
    examples: [
      {
        title: "Odoo",
        text: "A sales manager asks the AI for all open quotations above ₹5 lakh. It reads them straight from Odoo, lists them by customer and prepares a follow-up email for each one, ready to approve and send.",
      },
      {
        title: "Files and documents",
        text: "Staff ask questions about contracts kept in SharePoint or Google Drive. The AI answers with the file name and page, and only uses the files that person is allowed to open.",
      },
      {
        title: "Your database",
        text: "Management asks for this month's margin by product line. The AI runs the query on the company database and answers with a table and a chart, without anyone exporting data to Excel.",
      },
    ],
    get: ["A connector for each tool you choose", "Permissions that follow each person's access", "A log of every question and action", "One setup that works with Claude, ChatGPT, Gemini or a private model"],
    with: ["Claude", "ChatGPT", "Gemini", "Odoo", "Microsoft 365", "Google Workspace", "Slack", "PostgreSQL", "Any tool with an API"],
    first: "First connector as soon as possible",
  },
  "custom-ai-features": {
    short: "AI built into your Android or web apps.",
    what: "We add AI features to your own apps and websites: smart search, assistants, photo recognition, recommendations and voice. We use leading AI models or open-source ones, whichever fits your cost and privacy needs.",
    how: [
      "We define the feature and how to measure its success.",
      "We choose the model and test it on real examples.",
      "We build it into your app, with fallbacks and limits.",
      "We watch quality and cost after launch.",
    ],
    example: "A field-service app lets technicians photograph a part. The app identifies it and opens the right repair guide.",
    get: [
      "The AI feature in your app",
      "A model choice with cost estimates",
      "Usage limits and monitoring",
      "Ongoing improvements",
    ],
    with: ["Android", "Web", "OpenAI", "Claude", "Gemini", "Open-source models"],
    first: "First version as soon as possible",
  },
  "private-ai": {
    short: "AI that keeps your data inside the company.",
    what: "For sensitive data, we run AI models on your own servers or in a private cloud in the region you choose. Your documents and customer data stay inside your company, and you control every log.",
    how: [
      "We assess which data is sensitive and where it may go.",
      "We choose open models that fit your hardware and tasks.",
      "We set up the servers, access rights and monitoring.",
      "We connect the private AI to your other systems.",
    ],
    example: "A healthcare provider uses a private assistant over its internal documents, with nothing sent to outside AI services.",
    get: [
      "AI models on your own infrastructure",
      "Access control and audit logs",
      "Tuning for speed and cost",
      "Maintenance and updates",
    ],
    with: ["Llama", "Mistral", "Qwen", "Your own servers", "Private cloud"],
    first: "First version as soon as possible",
  },
  "ai-training": {
    short: "Use AI tools safely and well at work.",
    what: "Practical training on tools like ChatGPT, Claude and Copilot: what they do well, where they go wrong, and how to use them with company data safely. Every session uses your team's own everyday tasks.",
    how: [
      "We learn which tasks each team does every day.",
      "Hands-on sessions with real examples from your work.",
      "A simple guide to good and forbidden uses.",
      "A follow-up session for new questions.",
    ],
    example: "A sales team learns to draft proposals and follow-ups faster, without pasting confidential prices into public tools.",
    get: [
      "Sessions for each team",
      "A company guide to using AI",
      "Prompt templates for common tasks",
      "A follow-up session",
    ],
    with: ["ChatGPT", "Claude", "Microsoft Copilot", "Gemini"],
    first: "First session as soon as possible",
  },
  "ai-governance": {
    short: "Clear rules, checked risks, well-documented use.",
    what: "We help you set rules for using AI, check the risks of each AI system, and document what data goes where. The work follows India's DPDP Act, the EU's GDPR and, for business in Europe, the EU AI Act.",
    how: [
      "We list the AI tools and data flows you use today.",
      "We check each one for risk, privacy and security.",
      "We write a clear AI policy and simple procedures.",
      "We set up regular reviews as the rules and tools change.",
    ],
    example: "An exporter selling into Europe gets a clear record of its AI systems and data flows, ready for its customers' questions.",
    get: ["An inventory of AI tools and data flows", "A risk assessment", "An AI use policy", "A review schedule"],
    with: ["DPDP Act", "GDPR", "EU AI Act"],
    first: "First review as soon as possible",
  },
};

const need = <T,>(table: Record<string, T>, id: string): T => {
  const words = table[id];
  if (!words) throw new Error(`lib/ai-services.ts has no words for "${id}". Add them, or remove "${id}" from lib/ai-catalog.ts.`);
  return words;
};

export const aiAreas: AiArea[] = aiCatalog.map((a) => ({
  ...a,
  ...need(areaWords, a.id),
  services: a.services.map((s) => ({ ...s, ...need(serviceWords, s.id) })),
}));
