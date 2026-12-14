"use client";

import type { Values } from "@/lib/inquiry/options";
import { useOpenInquiry } from "@/lib/use-open-inquiry";

export default function InquiryLink({
  prefill,
  className = "",
  children,
}: {
  prefill: Partial<Values>;
  className?: string;
  children: React.ReactNode;
}) {
  const open = useOpenInquiry();
  return (
    <button type="button" onClick={() => open(prefill)} className={className}>
      {children}
    </button>
  );
}
