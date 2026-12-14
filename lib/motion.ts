// Loads GSAP only in the browser, once, and only when something needs it.
// This keeps the animation code out of the first page load.
type Motion = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  SplitText: typeof import("gsap/SplitText").SplitText;
};

let cached: Promise<Motion> | null = null;

export function loadMotion(): Promise<Motion> {
  if (!cached) {
    cached = Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/SplitText"),
    ]).then(([g, st, sp]) => {
      g.gsap.registerPlugin(st.ScrollTrigger, sp.SplitText);
      return {
        gsap: g.gsap,
        ScrollTrigger: st.ScrollTrigger,
        SplitText: sp.SplitText,
      };
    });
  }
  return cached;
}

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function hasFinePointer() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

/* Shared pointer position (-1 to 1 across the window), read by the 3D scene. */
export const pointer = { x: 0, y: 0 };

/* True only where the JavaScript animation layer should run: a mouse or
   trackpad, and no request for reduced motion. Touch screens skip it entirely
   so phones download and run none of the animation code. */
export function canAnimateJs() {
  return hasFinePointer() && !prefersReducedMotion();
}

/* Runs a function after the page has loaded and the browser is idle, so the
   animation code never competes with the first paint. */
export function whenIdle(fn: () => void) {
  const run = () => {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(fn, { timeout: 2000 });
    } else {
      setTimeout(fn, 300);
    }
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
}
