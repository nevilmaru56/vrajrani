"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { MODE_EVENT, PREFILL_EVENT, inquiryHref } from "@/lib/inquiry-bus";
import type { Values } from "@/lib/inquiry/options";
import { scrollToId } from "@/lib/scroll";

/* Opens the inquiry form with some answers filled in. On the contact page it
   fills the form in place; anywhere else it goes to the contact page. */
export function useOpenInquiry() {
  const router = useRouter();
  return (prefill: Partial<Values> = {}) => {
    if (window.location.pathname === "/contact") {
      window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: prefill }));
      scrollToId("inquiry", false);
    } else {
      router.push(inquiryHref(prefill));
    }
  };
}

/* A link straight to one door of the contact page: "call", "support", "guide"
   or "project". On the contact page itself it opens the door in place. */
export const modeHref = (mode: string) => `/contact?mode=${mode}#inquiry`;

export function openModeOnClick(mode: string, after?: () => void) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    after?.();
    if (window.location.pathname !== "/contact") return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent(MODE_EVENT, { detail: mode }));
    scrollToId("inquiry", false);
  };
}
