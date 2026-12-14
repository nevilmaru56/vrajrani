"use client";

import { useEffect, useRef, useState } from "react";
import { aiCatalog } from "@/lib/ai-catalog";

/* Stays under the top bar while you read, and shows which area you are in. */
export default function AreaNav() {
  const [active, setActive] = useState("");
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const sections = aiCatalog
      .map((a) => document.getElementById(`area-${a.id}`))
      .filter((s): s is HTMLElement => !!s);
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (seen[0]) setActive(seen[0].target.id.replace("area-", ""));
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // On narrow screens the bar scrolls sideways: keep the current area in view.
  useEffect(() => {
    const ul = list.current;
    const link = ul?.querySelector<HTMLElement>(`[data-area="${active}"]`);
    if (!ul || !link || ul.scrollWidth <= ul.clientWidth) return;
    const left = link.offsetLeft - (ul.clientWidth - link.offsetWidth) / 2;
    ul.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="AI areas" className="ai-nav">
      <ul
        ref={list}
        className="relative mx-auto flex max-w-6xl gap-2 overflow-x-auto px-6 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {aiCatalog.map((a) => (
          <li key={a.id} className="shrink-0">
            <a
              href={`#area-${a.id}`}
              data-area={a.id}
              aria-current={active === a.id ? "location" : undefined}
              className="ai-nav-link"
            >
              {a.planet}
              <span className="ai-nav-count">
                {a.services.length}
                <span className="sr-only"> services</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
