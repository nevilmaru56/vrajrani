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
  const marks = useRef<HTMLSpanElement[]>([]);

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

    /* The hero can be shown shrunk and tilted (inside the laptop of the home
       story), so the pointer is mapped through the projected corners of the
       hero back to its own, untransformed coordinates. */
    const toLocal = (cx: number, cy: number) => {
      const q = marks.current.map((m) => m.getBoundingClientRect());
      if (q.length < 4) return null;
      const [x0, y0, x1, y1, x2, y2, x3, y3] = [
        q[0].left, q[0].top, q[1].left, q[1].top, q[2].left, q[2].top, q[3].left, q[3].top,
      ];
      const sx = x0 - x1 + x2 - x3;
      const sy = y0 - y1 + y2 - y3;
      let g = 0,
        h = 0;
      if (Math.abs(sx) > 1e-6 || Math.abs(sy) > 1e-6) {
        const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
        const den = dx1 * dy2 - dx2 * dy1;
        if (Math.abs(den) < 1e-9) return null;
        g = (sx * dy2 - dx2 * sy) / den;
        h = (dx1 * sy - sx * dy1) / den;
      }
      const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0;
      const d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
      // Invert [[a b c] [d e f] [g h 1]] and apply it to the pointer.
      const A = e - f * h, B = c * h - b, C = b * f - c * e;
      const D = f * g - d, E = a - c * g, F = c * d - a * f;
      const G = d * h - e * g, Hh = b * g - a * h, I = a * e - b * d;
      const w = G * cx + Hh * cy + I;
      if (Math.abs(w) < 1e-9) return null;
      const u = (A * cx + B * cy + C) / w;
      const v = (D * cx + E * cy + F) / w;
      return { u, v, x: u * root.offsetWidth, y: v * root.offsetHeight };
    };

    const follow = (cx: number, cy: number) => {
      const p = toLocal(cx, cy);
      const inside = !!p && p.u >= 0 && p.u <= 1 && p.v >= 0 && p.v <= 1;
      if (p && inside) {
        if (!moved || r < 1) {
          x = tx = p.x;
          y = ty = p.y;
        }
        tx = p.x;
        ty = p.y;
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
      tx = root.offsetWidth * (0.1 + 0.32 * u);
      ty = Math.min(root.offsetHeight * 0.45, 330) + Math.sin(u * 5) * 18;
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

  const corner = ["left-0 top-0", "right-0 top-0", "right-0 bottom-0", "left-0 bottom-0"];
  return (
    <>
      {corner.map((pos, i) => (
        <span
          key={pos}
          ref={(n) => {
            if (n) marks.current[i] = n;
          }}
          aria-hidden="true"
          className={`pointer-events-none absolute h-0 w-0 ${pos}`}
        />
      ))}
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
