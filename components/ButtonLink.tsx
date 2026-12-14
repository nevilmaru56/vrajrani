import Link from "next/link";
import HashLink from "@/components/HashLink";
import type { MouseEvent, ReactNode } from "react";

type Variant = "gold" | "outline" | "royal" | "light";

const styles: Record<Variant, string> = {
  gold: "gold-grad text-ink shadow-sm hover:brightness-110",
  outline: "border border-ink/35 text-ink hover:bg-ink/5",
  royal: "bg-royal text-cream hover:bg-royal-deep",
  light: "border border-cream/60 text-cream hover:bg-cream/10",
};

export default function ButtonLink({
  href,
  variant = "gold",
  size = "md",
  className = "",
  onClick,
  children,
}: {
  href: string;
  variant?: Variant;
  size?: "sm" | "md";
  className?: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
}) {
  const external = /^(https?:|mailto:|tel:)/.test(href);
  const sizing = size === "sm" ? "px-5 py-2 text-[13px]" : "px-7 py-3 text-[15px]";
  const cls = `inline-flex items-center justify-center whitespace-nowrap rounded-full font-mono font-semibold tracking-tight transition ${sizing} ${styles[variant]} ${className}`;

  if (href.startsWith("#")) {
    return (
      <HashLink href={href} data-magnetic className={cls}>
        {children}
      </HashLink>
    );
  }

  return external ? (
    <a href={href} data-magnetic className={cls} onClick={onClick}>
      {children}
    </a>
  ) : (
    <Link href={href} data-magnetic className={cls} onClick={onClick}>
      {children}
    </Link>
  );
}
