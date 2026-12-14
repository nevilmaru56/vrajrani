"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { scrollToId } from "@/lib/scroll";

/* A link to a section of the home page. On the home page it scrolls smoothly
   and draws a line under the section heading. From other pages it goes home. */
export default function HashLink({
  href,
  className,
  children,
  onNavigate,
  ...rest
}: {
  href: string; // "#contact" or "/#contact"
  className?: string;
  children: ReactNode;
  onNavigate?: () => void;
  "data-magnetic"?: boolean;
  "aria-current"?: "true" | undefined;
}) {
  const pathname = usePathname();
  const id = href.replace(/^\/?#/, "");
  const onHome = pathname === "/";

  if (!onHome) {
    return (
      <Link href={`/#${id}`} className={className} onClick={onNavigate} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={`#${id}`}
      className={className}
      {...rest}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        onNavigate?.();
        scrollToId(id);
      }}
    >
      {children}
    </a>
  );
}
