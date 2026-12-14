import { randomBytes, createHmac, timingSafeEqual } from "node:crypto";
import { kvGet, kvSet } from "@/lib/server/kv";
import type { Values } from "@/lib/inquiry/options";

export type Estimate = {
  summary: string;
  understanding: string[];
  phases: { name: string; what: string; weeks: string }[];
  team: { role: string; count: string; focus: string }[];
  timeline: string;
  effort: string;
  assumptions: string[];
  risks: string[];
  questions: string[];
  nextStep: string;
};

export type LeadStatus =
  | "new"
  | "queued"
  | "draft"
  | "sent"
  | "discarded"
  | "skipped";

export type Lead = {
  id: string;
  // Short reference the customer can quote, such as VR-261210-K7QM
  ref?: string;
  createdAt: string;
  values: Values;
  status: LeadStatus;
  estimate?: Estimate;
};

const TTL = 60 * 60 * 24 * 45;

export const newId = () => randomBytes(9).toString("base64url");

export async function saveLead(lead: Lead) {
  await kvSet(`lead:${lead.id}`, JSON.stringify(lead), TTL);
}

export async function getLead(id: string): Promise<Lead | null> {
  const raw = await kvGet(`lead:${id}`);
  return raw ? (JSON.parse(raw) as Lead) : null;
}

// Approval links are signed, so nobody can guess or forge one.
const secret = () => process.env.APPROVAL_SECRET ?? "";
export const approvalEnabled = () => secret().length >= 16;

export function signId(id: string) {
  return createHmac("sha256", secret()).update(id).digest("base64url").slice(0, 32);
}

export function makeToken(id: string) {
  return `${id}.${signId(id)}`;
}

export function readToken(token: string): string | null {
  if (!approvalEnabled()) return null;
  const [id, sig] = token.split(".");
  if (!id || !sig) return null;
  const good = signId(id);
  const a = Buffer.from(sig);
  const b = Buffer.from(good);
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}
