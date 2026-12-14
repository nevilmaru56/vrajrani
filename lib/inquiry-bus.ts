import type { Values } from "@/lib/inquiry/options";

export const PREFILL_EVENT = "inquiry:prefill";
// Opens one of the doors on the contact page: "project", "guide", "call" or "support".
export const MODE_EVENT = "inquiry:mode";

/* A link to the contact page with a service (and an optional note) already
   chosen in the form. */
export function inquiryHref(prefill: Partial<Values> = {}) {
  const q = new URLSearchParams();
  if (prefill.service) q.set("service", prefill.service);
  if (prefill.description) q.set("note", prefill.description);
  const s = q.toString();
  return `/contact${s ? `?${s}` : ""}#inquiry`;
}

/* Reads the answers that came in through inquiryHref. */
export function readPrefill(search: string): Partial<Values> | null {
  const q = new URLSearchParams(search);
  const service = q.get("service") ?? "";
  const description = q.get("note") ?? "";
  if (!service && !description) return null;
  return { service: service.slice(0, 40), description: description.slice(0, 2000) };
}
