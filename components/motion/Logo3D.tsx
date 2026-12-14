"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { canAnimateJs, whenIdle } from "@/lib/motion";

/* The big logo as one solid plane that tilts in 3D toward the pointer, with a
   gold glint that slides across it. Nothing is split into layers, so the logo
   never stretches or ghosts. The tilt is shared through CSS variables on the
   page root, so the copy of the logo inside the lens turns in step with it.
   Mouse and trackpad only. Phones and reduced motion get the still logo. */
export default function Logo3D({
  children,
  signal = false,
}: {
  children: ReactNode;
  signal?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (signal || !canAnimateJs()) return;
    const el = box.current;
    if (!el) return;
    const root = document.documentElement;
    let rx = 0, ry = 0, sx = 50;
    let tx = 0, ty = 0;
    let raf = 0;
    let visible = true;
    let lastMove = -1e9;
    let stop = () => {};

    const frame = (now: number) => {
      const idle = now - lastMove > 2600;
      if (idle) {
        const t = now / 1000;
        ty = Math.sin(t * 0.7) * 0.35;
        tx = Math.cos(t * 0.5) * 0.28;
      }
      ry += (tx * 13 - ry) * 0.07;
      rx += (-ty * 9 - rx) * 0.07;
      sx += (50 + tx * 70 - sx) * 0.07;
      root.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      root.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      root.style.setProperty("--sx", `${sx.toFixed(1)}%`);
      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      const span = Math.max(420, window.innerWidth * 0.4);
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      tx = clamp((e.clientX - (b.left + b.width / 2)) / span);
      ty = clamp((e.clientY - (b.top + b.height / 2)) / span);
      lastMove = performance.now();
    };

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });

    whenIdle(() => {
      window.addEventListener("pointermove", onMove, { passive: true });
      io.observe(el);
      raf = requestAnimationFrame(frame);
      stop = () => {
        window.removeEventListener("pointermove", onMove);
      };
    });

    return () => {
      stop();
      io.disconnect();
      cancelAnimationFrame(raf);
      ["--rx", "--ry", "--sx"].forEach((k) => root.style.removeProperty(k));
    };
  }, [signal]);

  return (
    <div ref={box} className="relative" style={{ perspective: "1200px" }}>
      <div
        className="relative will-change-transform"
        style={{
          transform:
            "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateZ(0)",
        }}
      >
        {children}
        {!signal && (
          <div
            aria-hidden="true"
            className="logo-glint pointer-events-none absolute inset-0"
          />
        )}
      </div>
      {!signal && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 left-1/2 h-6 w-3/5 -translate-x-1/2 rounded-[50%] bg-ink/20 blur-xl"
          style={{ transform: "translateX(calc(-50% + var(--ry, 0deg) * -2.2))" }}
        />
      )}
    </div>
  );
}
