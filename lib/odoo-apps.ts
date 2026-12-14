export type OdooApp = {
  id: string;
  name: string;
  summary: string;
  setup: string[];
  outcome: string;
};

export const odooApps: OdooApp[] = [
  {
    id: "crm",
    name: "CRM",
    summary: "Follow every lead from first enquiry to signed deal.",
    setup: [
      "Pipeline stages that match your real sales process",
      "Lead capture from your website, email and WhatsApp",
      "Reminders and follow-up rules so nothing is forgotten",
      "Dashboards for conversion and team workload",
    ],
    outcome:
      "Your team always knows who to call next, and managers see the pipeline without chasing updates.",
  },
  {
    id: "sales",
    name: "Sales",
    summary: "Quotes, orders and invoices in one flow.",
    setup: [
      "Quotation templates with your products and pricing",
      "Approval rules and discount limits",
      "Customer portal for online quote approval",
      "Direct link from order to delivery and invoice",
    ],
    outcome:
      "Quotes go out faster, and every order can be traced from first quote to payment.",
  },
  {
    id: "inventory",
    name: "Inventory",
    summary: "Know what you have, where it is and what to reorder.",
    setup: [
      "Warehouses, locations and product categories",
      "Barcode scanning for receipts and deliveries",
      "Reordering rules and stock alerts",
      "Lot and serial number tracking where needed",
    ],
    outcome:
      "Stock counts match reality, and purchasing stops being guesswork.",
  },
  {
    id: "purchase",
    name: "Purchase",
    summary: "Control what you buy and what you pay for.",
    setup: [
      "Vendor records and price lists",
      "Request for quotation and approval workflow",
      "Matching of orders, receipts and vendor bills",
      "Automatic reordering from inventory rules",
    ],
    outcome: "Every purchase has an owner, an approval and a paper trail.",
  },
  {
    id: "manufacturing",
    name: "Manufacturing",
    summary: "Plan production from bill of materials to finished goods.",
    setup: [
      "Bills of materials and work centres",
      "Production orders linked to stock and purchasing",
      "Shop floor view for operators on a tablet",
      "Cost tracking for each production order",
    ],
    outcome:
      "You see what can be made today, what is missing and what each job really costs.",
  },
  {
    id: "accounting",
    name: "Accounting",
    summary: "Keep books accurate and compliant with less manual entry.",
    setup: [
      "Chart of accounts with Indian localization and GST configured",
      "Bank statement import and reconciliation",
      "Invoicing and payment follow-up",
      "Financial reports ready for your accountant",
    ],
    outcome:
      "Month end gets shorter because data is entered once, at the source.",
  },
  {
    id: "ecommerce",
    name: "eCommerce",
    summary: "Sell online from the same system that holds your stock.",
    setup: [
      "Product catalogue synced with inventory",
      "Payment gateways and delivery methods",
      "Customer accounts and order tracking",
      "Website pages your team can edit",
    ],
    outcome:
      "Orders, stock and invoices stay in step without copying data between tools.",
  },
  {
    id: "hr",
    name: "HR",
    summary: "Manage people processes from hiring to leave.",
    setup: [
      "Employee records and organisation chart",
      "Recruitment pipeline for open roles",
      "Leave requests and approvals",
      "Attendance and expense claims",
    ],
    outcome:
      "HR admin moves out of spreadsheets and into one shared place.",
  },
];
