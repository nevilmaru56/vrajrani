"use client";

import Link from "next/link";
import type { Cta } from "@/components/story/beats";
import { useOpenInquiry } from "@/lib/use-open-inquiry";

const pill =
  "gold-grad inline-flex items-center justify-center whitespace-nowrap rounded-full px-6 py-2.5 font-mono text-[13px] font-semibold text-ink transition hover:brightness-110";

export default function StoryCta({ cta }: { cta: Cta }) {
  const openInquiry = useOpenInquiry();
  if (cta.kind === "link") {
    return (
      <Link href={cta.href} className={pill}>
        {cta.label}
      </Link>
    );
  }
  return (
    <button type="button" className={pill} onClick={() => openInquiry({ service: cta.service })}>
      {cta.label}
    </button>
  );
}
