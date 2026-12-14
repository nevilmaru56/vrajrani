// One place for smooth scrolling to a section, so the menu, the buttons and
// the service cards all behave the same way.
type LenisLike = {
  scrollTo: (
    target: HTMLElement | number,
    opts?: { offset?: number; duration?: number; immediate?: boolean; onComplete?: () => void },
  ) => void;
};

let lenis: LenisLike | null = null;
export const setLenis = (l: LenisLike | null) => {
  lenis = l;
};

/* Draws a gold line under a section's heading once the scroll arrives. */
export function flashHeading(el: HTMLElement) {
  const h = el.querySelector("h2");
  if (!h) return;
  h.classList.remove("heading-flash");
  void h.offsetWidth;
  h.classList.add("heading-flash");
  window.setTimeout(() => h.classList.remove("heading-flash"), 1800);
}

export function scrollToId(id: string, updateUrl = true) {
  const el = document.getElementById(id);
  if (!el) return false;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const done = () => flashHeading(el);
  if (lenis && !reduce) {
    // Use a plain number measured from the page itself. Asking Lenis to measure the
    // element drifts when a pinned section sits above it.
    const top = el.getBoundingClientRect().top + window.scrollY - 72;
    lenis.scrollTo(top, { duration: 1.5, onComplete: done });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY - 72;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
    if (!reduce) window.setTimeout(done, 700);
  }
  if (updateUrl) history.replaceState(null, "", `#${id}`);
  return true;
}

/* Moves to a section at once, without animation. Used when the content changes
   size under the reader, such as a long form turning into a short confirmation. */
export function jumpToId(id: string, gap = 16) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 72 - gap);
  if (lenis) lenis.scrollTo(top, { immediate: true });
  else window.scrollTo({ top, behavior: "instant" });
}
