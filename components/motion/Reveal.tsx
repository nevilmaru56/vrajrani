"use client";

import { useEffect, useRef } from "react";
import type { ElementType } from "react";
import { canAnimateJs, loadMotion, whenIdle } from "@/lib/motion";

/* Headline that rises line by line out of a mask as it scrolls into view.
   Mouse and trackpad screens get the split-line version once the page is idle.
   Everything else gets a CSS-only fade and rise (see .reveal-css), which needs
   no JavaScript. The text is always plain and visible.  Children must be a plain string. */
export default function Reveal({
  as: Tag = "h2",
  className = "",
  children,
}: {
  as?: ElementType;
  className?: string;
  children: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !canAnimateJs()) return;
    let split: { revert: () => void } | undefined;
    let cancelled = false;

    whenIdle(() => loadMotion().then(({ gsap, SplitText }) => {
      // Already on screen: leave it as it is rather than hiding and replaying it.
      if (cancelled || el.getBoundingClientRect().top < window.innerHeight * 0.88) return;
      el.classList.remove("reveal-css");
      split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        },
      });
    }));

    return () => {
      cancelled = true;
      split?.revert();
    };
  }, []);

  return (
    <Tag ref={ref} className={`reveal-css ${className}`}>
      {children}
    </Tag>
  );
}
