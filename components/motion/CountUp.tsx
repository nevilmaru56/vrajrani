"use client";

import { useEffect, useRef } from "react";

/* Counts up to a number when it scrolls into view. The final number is in the
   page from the start, so it is correct without JavaScript. */
export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const end = parseInt(value, 10);
    if (
      !el ||
      Number.isNaN(end) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    let raf = 0;
    el.textContent = "0";
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const run = (now: number) => {
        const u = Math.min(1, (now - t0) / 1100);
        const eased = 1 - Math.pow(1 - u, 3);
        el.textContent = String(Math.round(end * eased));
        if (u < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}
