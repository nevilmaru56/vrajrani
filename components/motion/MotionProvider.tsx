"use client";

import { useEffect } from "react";
import { canAnimateJs, loadMotion, pointer, whenIdle } from "@/lib/motion";
import { setLenis } from "@/lib/scroll";

/* Global motion setup: smooth scrolling (Lenis) wired to GSAP ScrollTrigger,
   and a shared pointer position. Does nothing for people who prefer reduced
   motion, who keep the browser's normal scrolling. */
export default function MotionProvider() {
  useEffect(() => {
    if (!canAnimateJs()) return;
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let stop = () => {};
    let cancelled = false;

    whenIdle(() => Promise.all([loadMotion(), import("lenis")]).then(
      ([{ gsap, ScrollTrigger }, { default: Lenis }]) => {
        if (cancelled) return;
        const lenis = new Lenis({
          duration: 1.15,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
        setLenis(lenis);
        document.documentElement.classList.add("lenis");
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        stop = () => {
          gsap.ticker.remove(tick);
          setLenis(null);
          lenis.destroy();
          document.documentElement.classList.remove("lenis");
        };
      },
    ));

    return () => {
      cancelled = true;
      stop();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return null;
}
