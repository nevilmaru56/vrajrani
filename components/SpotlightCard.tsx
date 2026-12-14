"use client";

import type { PointerEvent, ReactNode } from "react";

/* A card with a soft gold glow that follows the pointer. */
export default function SpotlightCard({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  function onMove(e: PointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  }

  return (
    <article onPointerMove={onMove} className={`spotlight ${className}`}>
      <div className="relative">{children}</div>
    </article>
  );
}
