"use client";

import { useEffect, useRef, useState } from "react";
import { acts, erpBeats } from "@/components/story/beats";
import Emblem from "@/components/story/Emblem";
import StoryCta from "@/components/story/StoryCta";
import { STILLS, StoryStage } from "@/components/story/StoryStage";

/* The story for phones, tablets and reduced motion, in the same three acts as
   the laptop story. Each act is one slide you can swipe through, step by step,
   with a still picture where the step has one. On a desktop the laptop story
   plays instead, so this section is hidden there (see .story-stills). */
export default function Story() {
  return (
    <section aria-labelledby="story-title" className="story-stills relative overflow-hidden bg-[#0b1240] text-cream">
      <div className="mx-auto max-w-6xl px-6 pt-20 sm:pt-28">
        <h2 id="story-title" className="max-w-2xl font-display text-4xl font-semibold leading-tight sm:text-5xl">
          Step inside the system behind the website
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-8 text-cream/80">
          Three acts: the front door, the system at work, and the world it lets you run.
        </p>
      </div>
      <div className="mx-auto grid max-w-6xl gap-16 py-16 sm:py-20">
        {acts.map((act, a) => (
          <article key={act.chapter} aria-labelledby={`act-${a}`} className="min-w-0">
            <div className="flex items-center gap-3 px-6">
              <Emblem kind={act.emblem} className="size-11 shrink-0" />
              <div>
                <p className="font-mono text-[12px] text-gold-light/85">
                  Act {a + 1} of {acts.length}
                </p>
                <h3 id={`act-${a}`} className="font-display text-3xl font-semibold leading-tight">
                  {act.chapter}
                </h3>
              </div>
            </div>
            <ol
              aria-label={`${act.chapter}, ${act.steps.length} steps`}
              className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-4 [scrollbar-width:thin]"
            >
              {act.steps.map((st, i) => {
                const still = erpBeats.findIndex((b) => b.title === st.title);
                return (
                  <li key={st.label} className="w-[85%] max-w-md shrink-0 snap-start sm:w-[60%]">
                    <div className="h-full overflow-hidden rounded-3xl border border-gold-light/30 bg-white/5">
                      {still >= 0 ? (
                        <div className="aspect-[4/3] border-b border-gold-light/20">
                          <LazyStill index={still} />
                        </div>
                      ) : (
                        <div className="relative grid aspect-[4/3] place-items-center overflow-hidden border-b border-gold-light/20 bg-[radial-gradient(70%_60%_at_50%_40%,#1c2557,#070b2a)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={act.emblem === "crown" ? "/brand/crown.webp" : "/brand/logo-hero-640.webp"} alt="" width={act.emblem === "crown" ? 342 : 640} height={act.emblem === "crown" ? 212 : 777} loading="lazy" className={act.emblem === "crown" ? "w-1/2" : "h-4/5 w-auto"} />
                        </div>
                      )}
                      <div className="p-6">
                        <p className="font-mono text-[12px] text-gold-light/85">
                          {i + 1} of {act.steps.length}: {st.label}
                        </p>
                        <p className="mt-2 font-display text-2xl font-semibold leading-snug">{st.title}</p>
                        <p className="mt-3 leading-7 text-cream/80">{st.text}</p>
                        <div className="mt-5">
                          <StoryCta cta={st.cta} />
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </article>
        ))}
      </div>
    </section>
  );
}

function LazyStill({ index }: { index: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className="h-full w-full bg-[#0b1240]">
      {near && <StoryStage s={STILLS[index]} viewBox="760 20 840 860" className="h-full w-full" />}
    </div>
  );
}
