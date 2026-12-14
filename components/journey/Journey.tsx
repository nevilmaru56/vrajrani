"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import HashLink from "@/components/HashLink";
import { START, STATES, Stage, collect, paint } from "@/components/journey/Stage";
import { useOpenInquiry } from "@/lib/use-open-inquiry";
import { canAnimateJs, loadMotion } from "@/lib/motion";

type Cta =
  | { kind: "hash"; href: string; label: string }
  | { kind: "ask"; service: string; label: string };

type Beat = {
  chapter: string;
  title: string;
  text: string;
  tone: "day" | "night";
  cta: Cta;
};

const beats: Beat[] = [
  {
    chapter: "Dusk",
    title: "Many small lights, all drifting apart.",
    text: "Orders in one app, stock in a spreadsheet, invoices in another tool, customers in chats. Each burns on its own, and no one sees the whole picture.",
    tone: "night",
    cta: { kind: "ask", service: "odoo-consulting", label: "Help me bring it together" },
  },
  {
    chapter: "The call",
    title: "One call, and everything finds its place.",
    text: "We bring your processes into one ERP, built on Odoo and shaped around the way your business already works.",
    tone: "night",
    cta: { kind: "hash", href: "#odoo", label: "Explore Odoo" },
  },
  {
    chapter: "Bloom",
    title: "Every department blooms from one root.",
    text: "Sales, inventory, accounting, manufacturing and HR share one source of truth. Implementation, migration, upgrades, custom modules, reports and training, all from one team.",
    tone: "night",
    cta: { kind: "hash", href: "#services", label: "See every service" },
  },
  {
    chapter: "The eye",
    title: "An eye that sees what you miss.",
    text: "AI reads documents, forecasts demand, answers routine questions and flags what needs attention, so your people spend their time on judgement.",
    tone: "night",
    cta: { kind: "ask", service: "ai-solution", label: "Ask about AI" },
  },
  {
    chapter: "The river",
    title: "One river, every shore connected.",
    text: "APIs, connectors and automation flows link your website, Android app, payments and bank, so information travels on its own instead of being copied by hand.",
    tone: "night",
    cta: { kind: "ask", service: "api-integration", label: "Connect my systems" },
  },
  {
    chapter: "Dawn",
    title: "Reign with intelligence.",
    text: "Tell us where your business stands today. The first conversation is free, and you leave it with a clear next step.",
    tone: "day",
    cta: { kind: "hash", href: "#contact", label: "Start the conversation" },
  },
];

// Timeline length and the moment each chapter begins.
const TOTAL = 14;
const STARTS = [0, 2, 4.2, 6, 9.4, 11.9].map((t) => t / TOTAL);
const longest = beats.reduce((a, b) => ((b.title + b.text).length > (a.title + a.text).length ? b : a));

const pill =
  "gold-grad inline-flex items-center justify-center whitespace-nowrap rounded-full px-6 py-2.5 font-mono text-[13px] font-semibold text-ink transition hover:brightness-110";

function CtaButton({ cta }: { cta: Cta }) {
  const openInquiry = useOpenInquiry();
  if (cta.kind === "hash") {
    return (
      <HashLink href={cta.href} className={pill}>
        {cta.label}
      </HashLink>
    );
  }
  return (
    <button type="button" className={pill} onClick={() => openInquiry({ service: cta.service })}>
      {cta.label}
    </button>
  );
}

const MQ = ["(hover: hover) and (pointer: fine)", "(prefers-reduced-motion: reduce)", "(min-width: 900px)"];
function subscribe(cb: () => void) {
  const list = MQ.map((q) => window.matchMedia(q));
  list.forEach((m) => m.addEventListener("change", cb));
  return () => list.forEach((m) => m.removeEventListener("change", cb));
}
const snapshot = () => canAnimateJs() && window.matchMedia(MQ[2]).matches;

/* The story of the page: one night in Vraj. On a computer the painting is
   pinned and plays while you scroll. On phones, tablets and for people who ask
   for less motion, each chapter is a still picture beside its words. */
export default function Journey() {
  const film = useSyncExternalStore(subscribe, snapshot, () => false);

  return (
    <section id="journey" aria-labelledby="journey-title" className="relative bg-[#0b1240] text-cream">
      <h2 id="journey-title" className="sr-only">
        One night in Vraj: how Vrajrani Solutions brings a business together
      </h2>
      {film ? <Film /> : <Stills />}
    </section>
  );
}

function Stills() {
  return (
    <div className="mx-auto grid max-w-6xl gap-16 px-6 py-20 sm:py-28">
      {beats.map((b, i) => (
        <article key={b.title} className="grid items-center gap-8 md:grid-cols-2">
          <div className={`overflow-hidden rounded-3xl ring-1 ring-gold/50 ${i % 2 ? "md:order-2" : ""}`}>
            <div className="aspect-[16/15]">
              <LazyStill index={i} />
            </div>
          </div>
          <div>
            <p className="font-display text-xl italic text-gold-light">{b.chapter}</p>
            <h3 className="mt-1 font-display text-3xl font-semibold leading-tight sm:text-4xl">{b.title}</h3>
            <p className="mt-4 max-w-md text-lg leading-8 text-cream/80">{b.text}</p>
            <div className="mt-6">
              <CtaButton cta={b.cta} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

/* Draws a still picture only when it comes near the screen, so phones do not
   build all six at once while the page loads. */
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
      {near && <Stage s={STATES[index]} viewBox="620 0 980 900" className="h-full w-full" />}
    </div>
  );
}

function Film() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let revert = () => {};
    let cancelled = false;

    loadMotion().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const caps = Array.from(el.querySelectorAll<HTMLElement>("[data-cap]"));
      const ticks = Array.from(el.querySelectorAll<HTMLElement>("[data-tick]"));
      const count = el.querySelector<HTMLElement>("[data-count]");
      const chapter = el.querySelector<HTMLElement>("[data-chapter]");
      let current = -1;
      let focusTimer = 0;

      const show = (i: number) => {
        if (i === current) return;
        current = i;
        caps.forEach((c, j) => {
          c.dataset.on = String(j === i);
          c.inert = j !== i;
        });
        ticks.forEach((t, j) => (t.dataset.on = String(j <= i)));
        if (count) count.textContent = `${String(i + 1).padStart(2, "0")} / ${String(beats.length).padStart(2, "0")}`;
        if (chapter) chapter.textContent = beats[i].chapter;
        const h = caps[i].querySelector("h3");
        if (h) {
          h.classList.remove("focus-in");
          void (h as HTMLElement).offsetWidth;
          h.classList.add("focus-in");
          window.clearTimeout(focusTimer);
          focusTimer = window.setTimeout(() => h.classList.remove("focus-in"), 900);
        }
      };

      const ctx = gsap.context(() => {
        const st = { ...START };
        const refs = collect(el);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: () => paint(refs, st),
          scrollTrigger: {
            trigger: el,
            start: "top 72px",
            end: () => `+=${Math.round(window.innerHeight * 7)}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              let idx = 0;
              STARTS.forEach((s0, j) => {
                if (self.progress >= s0) idx = j;
              });
              show(idx);
            },
          },
        });
        const later = { immediateRender: false };
        tl.to(st, { drift: 1, duration: 2.4 }, 0)
          .to(st, { moon: 0.5, duration: 2, ease: "power1.out" }, 0)
          .to(st, { night: 0.35, duration: 2 }, 0)
          .fromTo(st, { moon: 0.5 }, { moon: 1, duration: 1.4, ease: "power1.inOut", ...later }, 2)
          .fromTo(st, { night: 0.35 }, { night: 1, duration: 1.4, ...later }, 2)
          .to(st, { flute: 1, duration: 0.6, ease: "power2.out" }, 1.9)
          .to(st, { call: 1, duration: 1.7, ease: "power1.inOut" }, 2.3)
          .to(st, { ring: 1, duration: 0.7 }, 3.5)
          .to(st, { bloom: 1, duration: 1.7, ease: "power1.out" }, 4.2)
          .to(st, { roots: 1, duration: 0.8 }, 5.2)
          .to(st, { feather: 1, duration: 1 }, 6)
          .to(st, { zoom: 1, duration: 0.8, ease: "power2.in" }, 7)
          .to(st, { pupil: 1, duration: 0.45, ease: "power2.in" }, 7.8)
          .to(st, { aiBg: 1, duration: 0.15 }, 8.2)
          .to(st, { ai: 1, duration: 0.6 }, 8.3)
          .to(st, { pulse: 1, duration: 1.3 }, 8.3)
          .to(st, { map: 1, duration: 0.6 }, 9.4)
          .to(st, { river: 1, duration: 0.8 }, 9.6)
          .to(st, { stations: 1, duration: 0.6 }, 10)
          .to(st, { routes: 1, duration: 0.7 }, 10.3)
          .to(st, { flow: 1, duration: 1.6 }, 10.3)
          .to(st, { dawn: 1, duration: 0.6 }, 11.9)
          .to(st, { crown: 1, duration: 0.9, ease: "power2.out" }, 12.1)
          .to(st, { rays: 1, duration: 1.9 }, 12.1)
          .set({}, {}, TOTAL);
        paint(refs, st);
        show(0);
      }, el);

      requestAnimationFrame(() => ScrollTrigger.refresh());
      revert = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      revert();
    };
  }, []);

  return (
    <div ref={root}>
      <div className="relative h-[calc(100svh-72px)] overflow-hidden bg-[#0b1240]">
        <Stage s={START} film className="absolute inset-0 h-full w-full" />

        {/* A painted frame, as on a Pichwai */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 border border-gold/45" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-[18px] border border-gold/25" />

        <div className="absolute left-[5vw] top-1/2 w-[min(31rem,42vw)] -translate-y-1/2">
          <div className="relative">
            {beats.map((b, i) => (
              <article
                key={b.title}
                data-cap
                data-tone={b.tone}
                data-on={i === 0 ? "true" : "false"}
                className="j-cap group absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-3xl border p-8 shadow-xl backdrop-blur-md data-[tone=day]:border-gold/50 data-[tone=day]:bg-cream/85 data-[tone=day]:text-ink data-[tone=night]:border-gold-light/35 data-[tone=night]:bg-[#050b24]/70 data-[tone=night]:text-cream"
              >
                <p className="font-display text-xl italic text-gold-deep group-data-[tone=night]:text-gold-light">
                  {b.chapter}
                </p>
                <h3 className="mt-1 font-display text-4xl font-semibold leading-[1.05]">{b.title}</h3>
                <p className="mt-4 text-lg leading-8 opacity-85">{b.text}</p>
                <div className="mt-6">
                  <CtaButton cta={b.cta} />
                </div>
              </article>
            ))}
            <div className="invisible p-8" aria-hidden="true">
              <p className="font-display text-xl">{longest.chapter}</p>
              <p className="mt-1 font-display text-4xl leading-[1.05]">{longest.title}</p>
              <p className="mt-4 text-lg leading-8">{longest.text}</p>
              <div className="mt-6 h-10" />
            </div>
          </div>
        </div>

        <div className="absolute bottom-7 left-[5vw] right-32 flex items-center gap-4 font-mono text-[12px] text-white/90 mix-blend-difference">
          <span data-count>01 / 06</span>
          <div className="flex flex-1 gap-1.5" aria-hidden="true">
            {beats.map((_, i) => (
              <span
                key={i}
                data-tick
                data-on={i === 0 ? "true" : "false"}
                className="h-0.5 flex-1 bg-white/30 transition-colors data-[on=true]:bg-white"
              />
            ))}
          </div>
          <span data-chapter className="min-w-24 text-right">
            Dusk
          </span>
        </div>
      </div>
    </div>
  );
}
