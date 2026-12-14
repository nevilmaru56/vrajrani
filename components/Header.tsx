"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import ButtonLink from "@/components/ButtonLink";
import { nav } from "@/lib/site";
import { modeHref, openModeOnClick } from "@/lib/use-open-inquiry";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gold/30 bg-cream/90 text-ink backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-3"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/brand/logo-mark.webp"
            alt=""
            width={128}
            height={128}
            className="size-11 rounded-lg"
          />
          <span className="flex flex-col leading-none">
            <span className="brand-gold font-display text-2xl font-semibold tracking-[0.12em]">
              VRAJRANI
            </span>
            <span className="brand-gold-small mt-1 text-[10px] tracking-[0.42em]">
              SOLUTIONS
            </span>
            <span className="sr-only">, home</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 min-[920px]:flex xl:gap-8">
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`font-mono text-[13px] font-medium transition-colors hover:text-(--brand-feather) ${
                  active
                    ? "text-(--brand-feather) underline decoration-gold decoration-2 underline-offset-8"
                    : "text-ink/75"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <ButtonLink href={modeHref("call")} size="sm" onClick={openModeOnClick("call")}>
            Book a consultation
          </ButtonLink>
        </nav>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-lg border border-ink/20 min-[920px]:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            aria-hidden="true"
          >
            {open ? (
              <path d="M6 6l12 12M18 6 6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-gold/30 bg-cream min-[920px]:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col px-6 py-4">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-ink/10 py-4 text-lg transition-colors hover:text-(--brand-feather)"
              >
                {item.label}
              </Link>
            ))}
            <ButtonLink href={modeHref("call")} className="mt-5" onClick={openModeOnClick("call", () => setOpen(false))}>
              Book a consultation
            </ButtonLink>
          </div>
        </nav>
      )}
    </header>
  );
}
