"use client";

import { useEffect, useRef } from "react";
import { canAnimateJs, loadMotion, whenIdle } from "@/lib/motion";

/* A soft gold ring that trails the pointer and swells over links and buttons.
   Buttons marked data-magnetic lean towards the pointer. The normal cursor
   stays visible. Skipped on touch screens and for reduced motion. */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canAnimateJs()) return;
    const el = ring.current;
    if (!el) return;
    let off = () => {};
    let cancelled = false;

    whenIdle(() => loadMotion().then(({ gsap }) => {
      if (cancelled) return;
      gsap.set(el, { xPercent: -50, yPercent: -50 });
      const moveX = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
      const moveY = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
      let shown = false;
      let magnet: HTMLElement | null = null;

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!shown) {
          shown = true;
          gsap.to(el, { opacity: 1, duration: 0.3 });
        }
        moveX(e.clientX);
        moveY(e.clientY);

        const target = e.target as Element | null;
        const hot = !!target?.closest("a, button, summary, [data-magnetic]");
        gsap.to(el, {
          scale: hot ? 1.9 : 1,
          duration: 0.35,
          ease: "power3.out",
          overwrite: "auto",
        });

        const m = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
        if (m !== magnet) {
          if (magnet) {
            gsap.to(magnet, {
              x: 0,
              y: 0,
              duration: 0.6,
              ease: "elastic.out(1, 0.5)",
            });
          }
          magnet = m;
        }
        if (m) {
          const r = m.getBoundingClientRect();
          gsap.to(m, {
            x: (e.clientX - (r.left + r.width / 2)) * 0.22,
            y: (e.clientY - (r.top + r.height / 2)) * 0.3,
            duration: 0.4,
            ease: "power3.out",
          });
        }
      };

      const onLeave = () => gsap.to(el, { opacity: 0, duration: 0.3 });
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      off = () => {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
      };
    }));

    return () => {
      cancelled = true;
      off();
    };
  }, []);

  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90] size-9 rounded-full border border-gold opacity-0 mix-blend-multiply"
    />
  );
}
