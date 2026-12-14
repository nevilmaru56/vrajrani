import type { Contact } from "@/components/contact/ui";
import type { Kind, Values } from "@/lib/inquiry/options";

export type CallState = {
  topic: string;
  type: string;
  days: string[];
  window: string;
  note: string;
  nda: boolean;
};

export type SupportState = {
  severity: string;
  system: string;
  client: "" | "yes" | "no";
  text: string;
  pref: string;
};

export const emptyCall: CallState = { topic: "", type: "", days: [], window: "", note: "", nda: false };
export const emptySupport: SupportState = { severity: "", system: "", client: "", text: "", pref: "" };

/* Everything the letter needs to write itself. */
export type LetterData = {
  kind: Kind;
  contact: Contact;
  project: Partial<Values>;
  call: CallState;
  support: SupportState;
  zone: string;
};
