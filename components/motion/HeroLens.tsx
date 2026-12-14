"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { canAnimateJs, whenIdle } from "@/lib/motion";

/* A lens that follows the pointer across the hero and shows the dark signal
   layer underneath the cream page. Press and hold to widen it. Mouse and
   trackpad only: it is not rendered on touch screens or for reduced motion,
   and it is switched off for assistive technology and keyboard focus. */
export default function HeroLens({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  const layer = useRef<HTMLDivElement>(null);
  const rim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canAnimateJs()) return;
    whenIdle(() => setOn(true));
  }, []);

  useEffect(() => {
    if (!on) return;
    const el = layer.current;
    const ring = rim.current;
    const root = el?.parentElement;
    if (!el || !ring || !root) return;

    const base = () =>
      Math.round(Math.min(220, Math.max(150, window.innerWidth * 0.12)));
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      r = 0,
      tr = 0,
      raf = 0,
      introRaf = 0,
      moved = false,
      down = false,
      lastX = -1,
      lastY = -1;

    const apply = () => {
      el.style.setProperty("--lx", `${x}px`);
      el.style.setProperty("--ly", `${y}px`);
      el.style.setProperty("--lr", `${r}px`);
      const shown = r > 1;
      el.style.visibility = shown ? "visible" : "hidden";
      ring.style.visibility = shown ? "visible" : "hidden";
      ring.style.width = ring.style.height = `${r * 2}px`;
      ring.style.transform = `translate(${x - r}px, ${y - r}px)`;
    };

    const tick = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      r += (tr - r) * 0.14;
      apply();
      const settled =
        Math.abs(tx - x) < 0.3 && Math.abs(ty - y) < 0.3 && Math.abs(tr - r) < 0.3;
      if (settled) {
        x = tx;
        y = ty;
        r = tr;
        apply();
        raf = 0;
      } else {
        raf = requestAnimationFrame(tick);
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const follow = (cx: number, cy: number) => {
      const b = root.getBoundingClientRect();
      const inside = cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom;
      if (inside) {
        if (!moved || r < 1) {
          x = tx = cx - b.left;
          y = ty = cy - b.top;
        }
        tx = cx - b.left;
        ty = cy - b.top;
        tr = down ? base() * 3.4 : base();
        moved = true;
      } else {
        tr = 0;
      }
      kick();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lastX = e.clientX;
      lastY = e.clientY;
      cancelAnimationFrame(introRaf);
      follow(lastX, lastY);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = !(e.target as Element | null)?.closest("a, button, summary");
      if (lastX >= 0) follow(lastX, lastY);
    };
    const onUp = () => {
      down = false;
      if (lastX >= 0) follow(lastX, lastY);
    };
    const onScroll = () => {
      if (lastX >= 0) follow(lastX, lastY);
    };
    const onLeave = () => {
      tr = 0;
      kick();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    // One short sweep across the headline, so people see what the lens does.
    const t0 = performance.now();
    const intro = (now: number) => {
      const u = (now - t0) / 2600;
      const b = root.getBoundingClientRect();
      if (u >= 1 || b.bottom < 0 || b.top > window.innerHeight) {
        tr = 0;
        kick();
        return;
      }
      const e = Math.sin(u * Math.PI);
      tx = b.width * (0.1 + 0.32 * u);
      ty = Math.min(b.height * 0.45, 330) + Math.sin(u * 5) * 18;
      if (!moved) {
        x = tx;
        y = ty;
      }
      tr = base() * 0.9 * e;
      kick();
      introRaf = requestAnimationFrame(intro);
    };
    introRaf = requestAnimationFrame(intro);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(introRaf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [on]);

  if (!on) return null;

  return (
    <>
      <div
        ref={layer}
        data-lens
        inert
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-gradient-to-br from-forest via-[#0a3a40] to-royal-deep"
        style={{
          visibility: "hidden",
          clipPath: "circle(var(--lr, 0px) at var(--lx, 50%) var(--ly, 50%))",
        }}
      >
        {children}
      </div>
      <div
        ref={rim}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 rounded-full border border-gold-light shadow-[0_0_0_7px_rgba(200,150,46,0.14)]"
        style={{ visibility: "hidden", width: 0, height: 0 }}
      />
    </>
  );
}
