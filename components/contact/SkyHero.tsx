"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useNow, useZone } from "@/components/contact/clock";
import { cityOf, clock, hoursText, officeStatus, partsIn, sameClock } from "@/lib/office-time";
import { office, replyWithin, site } from "@/lib/site";

/* The scene is drawn in a 1000 x 460 box. Horizontal positions stretch with the
   page, vertical ones scale with the scene height, so HTML and SVG line up. */
const VW = 1000;
const VH = 460;
const limbY = (x: number) => {
  const t = x / VW;
  return (1 - t) * (1 - t) * 400 + 2 * t * (1 - t) * 280 + t * t * 400;
};
const YOU = { x: 200, y: limbY(200) };
const US = { x: 800, y: limbY(800) };
const ARC = `M${YOU.x},${YOU.y} C300,30 700,30 ${US.x},${US.y}`;
const LIMB = "M0,400 Q500,280 1000,400";
const GROUND = `${LIMB} L${1000},${460} L0,${460} Z`;
const pctX = (x: number) => `${(x / VW) * 100}%`;
const pctY = (y: number) => `${(y / VH) * 100}%`;

/* Sky colours through the day: top, middle and horizon. */
const KEYS: [number, string, string, string][] = [
  [0, "#040822", "#0a1445", "#1b2462"],
  [4.6, "#050a28", "#111b52", "#2a2c6c"],
  [6, "#1a2366", "#5a4b8c", "#e8a06c"],
  [7.5, "#2c4fa0", "#7da0d8", "#f2d7a7"],
  [12, "#2f62c2", "#86b0e4", "#f5e6c6"],
  [16.5, "#2a54ab", "#7b9ad2", "#f0d29f"],
  [18, "#29296c", "#8b4f78", "#ef985a"],
  [19.4, "#0e1647", "#2a2a69", "#5b4072"],
  [21, "#060c2e", "#0e194e", "#212867"],
  [24, "#040822", "#0a1445", "#1b2462"],
];

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = rgb(a);
  const B = rgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
};

function skyAt(h: number) {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [a, ...ca] = KEYS[i];
    const [b, ...cb] = KEYS[i + 1];
    if (h >= a && h <= b) {
      const t = (h - a) / (b - a);
      return ca.map((c, k) => mix(c, cb[k], t));
    }
  }
  return KEYS[0].slice(1) as string[];
}

const night = (h: number) =>
  h >= 7 && h <= 17 ? 0 : h >= 19.5 || h <= 4.8 ? 1 : h < 7 ? 1 - (h - 4.8) / 2.2 : (h - 17) / 2.5;

/* Where the sun or the moon sits in one half of the sky. */
function body(h: number, side: 0 | 1) {
  const x0 = side === 0 ? 40 : 540;
  if (h >= 6.2 && h <= 17.8) {
    const t = (h - 6.2) / 11.6;
    return { kind: "sun" as const, x: x0 + 420 * t, y: 330 - Math.sin(Math.PI * t) * 270 };
  }
  if (h >= 18.6 || h <= 5.4) {
    const t = ((h - 18.6 + 24) % 24) / 10.8;
    return { kind: "moon" as const, x: x0 + 420 * t, y: 330 - Math.sin(Math.PI * t) * 250 };
  }
  return null;
}

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}
const STARS = (() => {
  const r = rng(11);
  return Array.from({ length: 130 }, () => ({
    x: r() * VW,
    y: r() * 300,
    s: 0.45 + r() * 1.15,
    o: 0.3 + r() * 0.7,
  }));
})();

function Stars({ className, opacity }: { className: string; opacity: number }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${VW} ${VH}`}
      preserveAspectRatio="xMidYMid slice"
      style={{ opacity }}
      aria-hidden="true"
    >
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff6dc" opacity={s.o} />
      ))}
    </svg>
  );
}

function Body({ b }: { b: ReturnType<typeof body> }) {
  if (!b) return null;
  return (
    <span
      className={b.kind === "sun" ? "sky-sun" : "sky-moon"}
      style={{ left: pctX(b.x), top: pctY(b.y) }}
      aria-hidden="true"
    />
  );
}

const hourOf = (t: number, zone: string) => {
  const p = partsIn(new Date(t), zone);
  return p.h + p.mi / 60;
};

export default function SkyHero() {
  const now = useNow();
  const zone = useZone();
  const live = now > 0 && zone !== "";
  const light = useRef<HTMLSpanElement>(null);
  const path = useRef<SVGPathElement>(null);
  const reveal = useRef<SVGRectElement>(null);

  // One journey along the route when the page opens: from you to us.
  useEffect(() => {
    const dot = light.current;
    const p = path.current;
    const r = reveal.current;
    if (!dot || !p || !r) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      r.style.width = `${VW}px`;
      return;
    }
    const len = p.getTotalLength();
    const start = performance.now() + 700;
    const dur = 2300;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - start) / dur));
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const a = p.getPointAtLength(e * len);
      const b = p.getPointAtLength(Math.min(len, e * len + 1));
      dot.style.left = pctX(a.x);
      dot.style.top = pctY(a.y);
      r.style.width = `${k >= 1 ? VW : a.x}px`;
      dot.style.setProperty("--ang", `${Math.atan2(b.y - a.y, b.x - a.x)}rad`);
      dot.style.opacity = k <= 0 ? "0" : k >= 1 ? "0" : "1";
      if (k < 1) raf = requestAnimationFrame(tick);
      else dot.closest(".sky")?.setAttribute("data-arrived", "");
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const youH = live ? hourOf(now, zone) : 23;
  const usH = live ? hourOf(now, office.timeZone) : 3.5;
  const [lt, lm, lb] = skyAt(youH);
  const [rt, rm, rb] = skyAt(usH);
  const st = live ? officeStatus(new Date(now)) : null;
  const twoClocks = live && !sameClock(zone, office.timeZone, new Date(now));

  let sentence: string = site.hours;
  if (st) {
    const yours = (d: Date) => (twoClocks ? `, ${clock(d, zone)} your time` : "");
    if (st.open && st.closesAt) {
      sentence = `We are in the office until ${clock(st.closesAt, office.timeZone)} ${office.zone}${yours(st.closesAt)}.`;
    } else if (st.nextOpen) {
      const today = partsIn(new Date(now), office.timeZone);
      const next = partsIn(st.nextOpen, office.timeZone);
      const sameDay = today.d === next.d && today.mo === next.mo;
      const tomorrow = partsIn(new Date(now + 86_400_000), office.timeZone);
      const when = sameDay
        ? "today"
        : tomorrow.d === next.d && tomorrow.mo === next.mo
          ? "tomorrow"
          : `on ${new Intl.DateTimeFormat("en-GB", { timeZone: office.timeZone, weekday: "long" }).format(st.nextOpen)}`;
      sentence = `It is ${clock(new Date(now), office.timeZone)} in ${office.place}. We open ${when} at ${clock(st.nextOpen, office.timeZone)} ${office.zone}${yours(st.nextOpen)}.`;
    }
  }

  const wa = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent("Hello Vrajrani Solutions, I would like to talk about a project.")}`;

  return (
    <section className="sky relative isolate overflow-hidden text-cream" aria-labelledby="contact-title">
      <div
        className="sky-scene"
        style={
          {
            "--l-top": lt,
            "--l-mid": lm,
            "--l-bot": lb,
            "--r-top": rt,
            "--r-mid": rm,
            "--r-bot": rb,
          } as CSSProperties
        }
        aria-hidden="true"
      >
        <div className="sky-half sky-left" />
        <div className="sky-half sky-right" />
        <Stars className="sky-stars sky-stars-left" opacity={night(youH)} />
        <Stars className="sky-stars sky-stars-right" opacity={night(usH)} />
        <Body b={body(youH, 0)} />
        <Body b={body(usH, 1)} />

        <svg className="sky-svg" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="sky-route" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#f6e7bf" />
              <stop offset="0.5" stopColor="#e8c877" />
              <stop offset="1" stopColor="#5fd0c6" />
            </linearGradient>
            <linearGradient id="sky-air" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#5fd0c6" stopOpacity="0.2" />
              <stop offset="0.5" stopColor="#f0d68a" stopOpacity="0.95" />
              <stop offset="1" stopColor="#5fd0c6" stopOpacity="0.2" />
            </linearGradient>
            <filter id="sky-blur" x="-10%" y="-200%" width="120%" height="500%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
            <clipPath id="sky-reveal">
              <rect ref={reveal} className="sky-reveal" x="0" y="0" width={VW} height={VH} />
            </clipPath>
            <clipPath id="sky-ground">
              <path d={GROUND} />
            </clipPath>
            <linearGradient id="sky-fade" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id="sky-fade-mask" maskContentUnits="userSpaceOnUse">
              <rect x="0" y="280" width={VW} height="180" fill="url(#sky-fade)" />
            </mask>
          </defs>
          <g className="sky-route-g" clipPath="url(#sky-reveal)">
            <path d={ARC} className="sky-route-glow" vectorEffect="non-scaling-stroke" />
            <path ref={path} d={ARC} className="sky-route" vectorEffect="non-scaling-stroke" />
          </g>
          <path d={LIMB} className="sky-air" filter="url(#sky-blur)" />
          <path d={GROUND} className="sky-planet" />
          <g clipPath="url(#sky-ground)" mask="url(#sky-fade-mask)" className="sky-lines">
            {[1, 2, 3, 4, 5, 6].map((k) => {
              const dy = k * k * 2.6 + k * 7;
              return <path key={`a${k}`} d={`M0,${400 + dy} Q500,${280 + dy * 1.35} 1000,${400 + dy}`} vectorEffect="non-scaling-stroke" />;
            })}
            {Array.from({ length: 21 }, (_, i) => (
              <path key={`m${i}`} d={`M500,230 L${500 + (i - 10) * 150},${VH}`} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <path d={LIMB} className="sky-rim" vectorEffect="non-scaling-stroke" />
        </svg>

        <span ref={light} className="sky-light" />

        <div className="sky-logo" style={{ top: pctY(340) }}>
          <span className="sky-pool" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-mark-512.webp" alt="" width={512} height={512} decoding="async" fetchPriority="high" />
        </div>

        <div className="sky-mark sky-you" style={{ left: pctX(YOU.x), top: pctY(YOU.y) }}>
          <span className="sky-tag">
            <span className="sky-who">{live ? `You, ${cityOf(zone)}` : "You"}</span>
            <span className="sky-time">{live ? clock(new Date(now), zone) : " "}</span>
          </span>
        </div>
        <div className="sky-mark sky-us" style={{ left: pctX(US.x), top: pctY(US.y) }}>
          <span className="sky-tag">
            <span className="sky-who">Vrajrani, {office.place}</span>
            <span className="sky-time">{live ? clock(new Date(now), office.timeZone) : " "}</span>
          </span>
        </div>
      </div>

      <div className="sky-copy relative mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
        <div className="rise">
          <h1 id="contact-title" className="max-w-2xl text-balance font-display text-[2.6rem] font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Tell us where you want to start.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-cream/80">
            Plan a project, book a call or get help with a system that is already
            running. A consultant reads every message, and this page shows when to
            expect the reply.
          </p>
        </div>

        <div className="sky-status rise" style={{ animationDelay: "0.12s" }}>
          <p className="flex items-center gap-2.5 font-mono text-[13px] font-semibold text-cream">
            <span className={`sky-dot ${st ? (st.open ? "is-open" : "is-closed") : ""}`} aria-hidden="true" />
            <span aria-live="polite">{st ? (st.open ? "Office open now" : "Office closed now") : "Office hours"}</span>
          </p>
          <p className="mt-3 text-[15px] leading-7 text-cream/85">{sentence}</p>
          <p className="mt-1 text-[15px] leading-7 text-cream/60">
            First reply within {hoursText(replyWithin.project)}.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={wa} className="sky-btn">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 12a8.5 8.5 0 0 1-12.4 7.5L3.5 20.8l1.4-4.4A8.5 8.5 0 1 1 20.5 12Z" /></svg>
              WhatsApp
            </a>
            <a href={site.phoneHref} className="sky-btn">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3.5l1.6 4.2-2.2 1.4a11 11 0 0 0 6.5 6.5l1.4-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" /></svg>
              Call
            </a>
            <a href={`mailto:${site.email}`} className="sky-btn">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
              Email
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
