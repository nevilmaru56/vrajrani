"use client";

import { useEffect } from "react";

const OFFSET = 150; // top bar and area bar

/* Makes every deep dive linkable: opening one puts its name in the address,
   and opening the page with that address opens the same deep dive. */
export default function DeepLinks() {
  useEffect(() => {
    const open = (id: string) => {
      const d = document.getElementById(id);
      if (!(d instanceof HTMLDetailsElement)) return;
      d.open = true;
      requestAnimationFrame(() => {
        const top = d.getBoundingClientRect().top + window.scrollY - OFFSET;
        window.scrollTo({ top, behavior: "instant" });
      });
    };
    if (window.location.hash.startsWith("#svc-")) open(window.location.hash.slice(1));

    const onToggle = (e: Event) => {
      const d = e.target;
      if (!(d instanceof HTMLDetailsElement) || !d.classList.contains("ai-svc")) return;
      if (d.open) {
        history.replaceState(null, "", `#${d.id}`);
        // Closing the deep dive above can move this one up, out of sight.
        requestAnimationFrame(() => {
          const top = d.getBoundingClientRect().top;
          if (top < OFFSET - 10) window.scrollTo({ top: top + window.scrollY - OFFSET, behavior: "smooth" });
        });
      } else if (window.location.hash === `#${d.id}`) {
        history.replaceState(null, "", window.location.pathname);
      }
    };
    document.addEventListener("toggle", onToggle, true);
    const onHash = () => {
      if (window.location.hash.startsWith("#svc-")) open(window.location.hash.slice(1));
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      document.removeEventListener("toggle", onToggle, true);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);
  return null;
}
