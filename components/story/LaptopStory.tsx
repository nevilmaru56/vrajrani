"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { acts } from "@/components/story/beats";
import Emblem from "@/components/story/Emblem";
import StoryCta from "@/components/story/StoryCta";
import { START as ERP_START, StoryStage, collect as collectErp, paint as paintErp } from "@/components/story/StoryStage";
import Keyboard from "@/components/story/Keyboard";
import { loadMotion } from "@/lib/motion";

/* The landing page story.

   It starts on the real website. Scrolling shrinks the page into the screen of
   a laptop, where it sits in a browser. A cursor switches to the ERP tab and
   the camera moves into the screen for the ERP chapters (each scene inside the
   one before). Then the camera pulls back, a hologram of the world rises from
   the screen with the crown above it, and finally the laptop closes.

   Desktop only (see INTRO_SCRIPT in lib/intro.ts). Everyone else sees the
   normal hero followed by still pictures. */

const HEADER = 72;
const CB = 88; // browser tabs and address bar, in full-size pixels
const HH = 72; // the site header inside the browser
const TOTAL = 24.6;

// When each step of each act begins, in timeline units.
const AT = [
  [1.3, 3.4],
  [5.3, 8.4, 11.6, 13.9, 15.7],
  [19.5, 22.6],
];
const ACTS = acts.map((a, i) => ({ ...a, steps: a.steps.map((st, j) => ({ ...st, at: AT[i][j] })) }));

/* The night around the laptop: a field of stars, and a world below it with a
   golden rim and grid, the same world as on the contact page. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}
const STARS = (() => {
  const r = rng(23);
  return Array.from({ length: 150 }, (_, i) => ({
    x: r() * 1600,
    y: r() * 640,
    r: 0.5 + r() * 1.3,
    o: 0.25 + r() * 0.65,
    tw: i % 11 === 0,
    d: r() * 4,
  }));
})();

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Cam = { z: number; tx: number; ty: number };
const mix = (a: Cam, b: Cam, t: number, exp = false): Cam => ({
  z: exp ? a.z * Math.pow(b.z / a.z, t) : lerp(a.z, b.z, t),
  tx: lerp(a.tx, b.tx, t),
  ty: lerp(a.ty, b.ty, t),
});

/* The hologram: a turning globe with our systems on it, linked by arcs. */
const NODES = [
  { label: "ERP", lat: 0.15, lon: 0 },
  { label: "Odoo", lat: 0.55, lon: 0.9 },
  { label: "AI", lat: -0.35, lon: 0.6 },
  { label: "Payments", lat: 0.2, lon: 1.8 },
  { label: "Website", lat: -0.55, lon: 2.6 },
  { label: "Android", lat: 0.45, lon: 3.4 },
  { label: "Banking", lat: -0.1, lon: 4.3 },
  { label: "Reports", lat: 0.68, lon: 5.2 },
];
const LINKS: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [1, 5], [2, 4], [3, 6], [5, 7], [4, 6], [0, 7], [1, 3],
];
const DOTS = (() => {
  const out: { lat: number; lon: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const lat = -1.2 + (i * 2.4) / 7;
    for (let j = 0; j < 14; j++) out.push({ lat, lon: (j * 2 * Math.PI) / 14 + (i % 2) * 0.22 });
  }
  return out;
})();
const MERIDIANS = [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI) / 6);
const PARALLELS = [-60, -30, 0, 30, 60].map((d) => (d * Math.PI) / 180);
function project(lat: number, lon: number, a: number) {
  const c = Math.cos(lat);
  const l = lon + a;
  return { x: 100 * c * Math.sin(l), y: -100 * Math.sin(lat), z: c * Math.cos(l) };
}

const noop = () => () => {};
const introOn = () => document.documentElement.dataset.intro === "1";

export default function LaptopStory({ children }: { children: ReactNode }) {
  const film = useSyncExternalStore(noop, introOn, () => false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!film || !el) return;
    let cancelled = false;
    let revert = () => {};
    const stage = el.querySelector<HTMLElement>(".lt-stage")!;
    const screen = el.querySelector<HTMLElement>(".lt-screen")!;
    const erpEl = el.querySelector<HTMLElement>(".lt-erp")!;
    const holo = el.querySelector<SVGSVGElement>(".lt-holo")!;
    const hq = (k: string) => holo.querySelector<SVGElement>(`[data-h="${k}"]`);
    const H = {
      beam: hq("beam"),
      globe: hq("globe"),
      crown: el.querySelector<HTMLImageElement>(".lt-crown"),
      mer: Array.from(holo.querySelectorAll<SVGElement>("[data-mer]")),
      dots: Array.from(holo.querySelectorAll<SVGElement>("[data-dot]")),
      nodes: Array.from(holo.querySelectorAll<SVGElement>("[data-node]")),
      arcs: Array.from(holo.querySelectorAll<SVGElement>("[data-arc]")),
    };
    const caps = Array.from(el.querySelectorAll<HTMLElement>("[data-cap]"));
    const ticks = Array.from(el.querySelectorAll<HTMLElement>("[data-tick]"));
    const hud = el.querySelector<HTMLElement>(".lt-hud");
    const count = el.querySelector<HTMLElement>("[data-count]");
    const chapterEl = el.querySelector<HTMLElement>("[data-chapter]");

    const g = {
      W: 0, H: 0, fit: 0.35, sw: 0, lh: 0, bd: 0, hingeY: 0, oy: 0,
      camIn: { z: 1, tx: 0, ty: 0 } as Cam,
      camLaptop: { z: 1, tx: 0, ty: 0 } as Cam,
      camPulled: { z: 1, tx: 0, ty: 0 } as Cam,
      camClosed: { z: 1, tx: 0, ty: 0 } as Cam,
    };

    /* The laptop is built at full window size, with a screen exactly as large as
       the window, and the camera shrinks it. The screen is then always drawn at
       full resolution, so text stays sharp while the camera moves. */
    const measure = () => {
      const W = stage.clientWidth;
      const Hv = window.innerHeight - HEADER;
      // Slim bezels like a modern 15-inch laptop: thin sides and top, a slightly
      // deeper chin below the screen.
      const bez = 0.008 * W;
      const top = 0.015 * W;
      const chin = 0.032 * W;
      const fit = Math.min(0.4, (0.47 * Hv) / (CB + HH + Hv + top + chin));
      const sw = W;
      const sh = CB + HH + Hv;
      const lw = sw + 2 * bez;
      const lh = sh + top + chin;
      const bd = lh;
      const hingeY = chin + Hv; // puts the page area exactly on the window at full zoom
      const oy = Hv / 2;
      const cOpen = hingeY - 0.22 * lh;
      const cClosed = hingeY + 0.39 * bd;
      const dx = 0.13 * W;
      Object.assign(g, {
        W, H: Hv, fit, sw, lh, bd, hingeY, oy,
        camIn: { z: 1, tx: 0, ty: 0 },
        camLaptop: { z: fit, tx: dx, ty: 0.5 * Hv - oy - fit * (cOpen - oy) },
        camPulled: { z: 0.7 * fit, tx: dx, ty: 0.76 * Hv - oy - 0.7 * fit * (cOpen - oy) },
        camClosed: { z: 0.8 * fit, tx: dx, ty: 0.52 * Hv - oy - 0.8 * fit * (cClosed - oy) },
      });
      const px = (n: number) => `${n.toFixed(2)}px`;
      const vars: Record<string, string> = {
        "--W": px(W), "--H": px(Hv), "--u": (1 / fit).toFixed(4),
        "--sw": px(sw), "--sh": px(sh), "--bez": px(bez), "--bez-top": px(top), "--chin": px(chin),
        "--lw": px(lw), "--lh": px(lh), "--bw": px(lw), "--bd": px(bd),
        "--hinge-y": px(hingeY), "--ox": px(W / 2), "--oy": px(oy),
      };
      for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
      holo.setAttribute("viewBox", `0 0 ${W.toFixed(0)} ${Hv.toFixed(0)}`);
    };

    const st = {
      ...ERP_START, z: 1,
      zin: 1, tab: 0, cur: 0, click: 0, pull: 0, holo: 0, holoOut: 0, arcs: 0, crown: 0, spin: 0, off: 0, shut: 0,
    };
    const erpRefs = collectErp(erpEl);

    /* Keep the screen sharp while the camera moves. Chrome draws a moving layer
       once and then only scales that picture, so the screen is drawn at the
       largest zoom it has been seen at (normally full size, as the story starts
       on the real page) and the picture is reused when the camera pulls back.
       When the camera moves in closer than that picture, it is drawn again. */
    let sharpZ = 0;
    let sharpRaf = 0;
    const keepSharp = (z: number, flat: boolean) => {
      if (flat) {
        // Flat pages have no screen layer; it is made again when the laptop returns.
        sharpZ = 0;
        return;
      }
      if (sharpZ > 0 && z <= sharpZ * 1.08) return;
      sharpZ = Math.max(z, sharpZ);
      screen.style.willChange = "auto";
      cancelAnimationFrame(sharpRaf);
      sharpRaf = requestAnimationFrame(() => {
        sharpRaf = requestAnimationFrame(() => {
          screen.style.willChange = "transform";
        });
      });
    };

    const apply = () => {
      const set = (k: string, v: string) => el.style.setProperty(k, v);
      let cam: Cam;
      let tilt = 62;
      if (st.zin > 0) {
        const k = ease(st.zin);
        cam = mix(g.camLaptop, g.camIn, k, true);
        tilt = 62 - 10 * k;
        set("--lz", `${((6 / g.fit) * (1 - k)).toFixed(2)}px`);
      } else if (st.shut > 0) {
        const k = ease(st.shut);
        cam = mix(g.camPulled, g.camClosed, k);
        tilt = lerp(62, 38, k);
        set("--lz", `${(6 / g.fit).toFixed(2)}px`);
      } else {
        cam = mix(g.camLaptop, g.camPulled, ease(st.pull));
        set("--lz", `${(6 / g.fit).toFixed(2)}px`);
      }
      set("--zoom", cam.z.toFixed(5));
      set("--tx", `${cam.tx.toFixed(2)}px`);
      set("--ty", `${cam.ty.toFixed(2)}px`);
      set("--tilt", `${tilt.toFixed(2)}deg`);
      set("--lid", `${(-52 - 128 * ease(st.shut)).toFixed(2)}deg`);
      set("--tab", st.tab.toFixed(3));
      set("--off", st.off.toFixed(3));

      // The cursor travels to the ERP tab and clicks it.
      const c = ease(st.cur);
      set("--cur-x", `${lerp(0.62 * g.W, 470, c).toFixed(1)}px`);
      set("--cur-y", `${lerp(CB + HH + 0.55 * g.H, 24, c).toFixed(1)}px`);
      set("--cur-o", ((st.cur > 0 ? 1 : 0) * (1 - clamp((st.tab - 0.4) / 0.3))).toFixed(3));
      set("--press", (1 - 0.2 * Math.sin(st.click * Math.PI)).toFixed(3));
      set("--rip-o", (st.click > 0 ? (1 - st.click) * 0.9 : 0).toFixed(3));
      set("--rip-s", (0.2 + st.click * 1.2).toFixed(3));
      const tab = st.tab >= 0.5 ? "erp" : "site";
      if (el.dataset.tab !== tab) el.dataset.tab = tab;

      // Without the laptop frame around it, the page or the ERP is drawn flat.
      const flat = st.zin >= 0.999 ? (st.tab >= 0.5 ? "erp" : "site") : "";
      if ((el.dataset.flat ?? "") !== flat) {
        if (flat) el.dataset.flat = flat;
        else delete el.dataset.flat;
      }
      keepSharp(cam.z, !!flat);

      if (st.tab > 0) paintErp(erpRefs, st);

      // The hologram of the world above the laptop.
      const k = ease(st.holo) * (1 - ease(st.holoOut));
      holo.style.opacity = k > 0.001 ? "1" : "0";
      if (H.crown && k <= 0.001) H.crown.style.opacity = "0";
      if (k > 0.001) {
        const R = 0.14 * g.H;
        const lx = g.W / 2 + cam.tx;
        const screenTop = g.oy + cam.ty + cam.z * (g.hingeY - g.lh * 0.985 - g.oy);
        const gy = Math.min(0.3 * g.H, screenTop - R - 0.04 * g.H);
        const cy = lerp(screenTop, gy, k);
        const s = lerp(0.12, 1, k);
        const rs = (R / 100) * s;
        H.globe?.setAttribute("transform", `translate(${lx.toFixed(1)} ${cy.toFixed(1)}) scale(${rs.toFixed(4)})`);
        H.globe?.setAttribute("opacity", clamp(k * 1.6).toFixed(3));
        const half = g.sw * cam.z * 0.42;
        H.beam?.setAttribute(
          "points",
          `${(lx - half).toFixed(1)},${screenTop.toFixed(1)} ${(lx + half).toFixed(1)},${screenTop.toFixed(1)} ${(lx + R * s * 0.9).toFixed(1)},${cy.toFixed(1)} ${(lx - R * s * 0.9).toFixed(1)},${cy.toFixed(1)}`,
        );
        H.beam?.setAttribute("opacity", (k * 0.75).toFixed(3));
        const a = st.spin * Math.PI * 1.3;
        H.mer.forEach((m, i) => m.setAttribute("rx", (100 * Math.abs(Math.sin(MERIDIANS[i] + a))).toFixed(2)));
        H.dots.forEach((d, i) => {
          const p = project(DOTS[i].lat, DOTS[i].lon, a);
          d.setAttribute("cx", p.x.toFixed(1));
          d.setAttribute("cy", p.y.toFixed(1));
          d.setAttribute("opacity", (p.z > 0 ? p.z * 0.75 : 0).toFixed(2));
        });
        const pts = NODES.map((n) => project(n.lat, n.lon, a));
        H.nodes.forEach((n, i) => {
          n.setAttribute("transform", `translate(${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)})`);
          n.setAttribute("opacity", clamp(pts[i].z * 1.6).toFixed(2));
        });
        H.arcs.forEach((arc, i) => {
          const [p, q] = [pts[LINKS[i][0]], pts[LINKS[i][1]]];
          const mx = ((p.x + q.x) / 2) * 1.5;
          const my = ((p.y + q.y) / 2) * 1.5;
          arc.setAttribute("d", `M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`);
          arc.setAttribute("opacity", clamp(Math.min(p.z, q.z) * 2).toFixed(2));
          arc.setAttribute("stroke-dashoffset", (1 - st.arcs).toFixed(3));
        });
        const cr = ease(st.crown);
        const cw = 2.1 * R; // the crown is a little wider than the globe
        const ch = cw * (212 / 342);
        const crownY = cy - R * s - ch * 0.72 - (1 - cr) * 0.18 * g.H;
        if (H.crown) {
          H.crown.style.width = `${cw.toFixed(1)}px`;
          H.crown.style.transform = `translate3d(${(lx - cw / 2).toFixed(1)}px, ${crownY.toFixed(1)}px, 0)`;
          H.crown.style.opacity = (cr * clamp(k * 1.6)).toFixed(3);
        }
      }
    };

    let curA = -2;
    let curS = -2;
    let focusTimer = 0;
    /* Shows act a at step s: the act's card, its step, and the progress. */
    const show = (a: number, step: number) => {
      if (a === curA && step === curS) return;
      curA = a;
      curS = step;
      caps.forEach((c, j) => {
        c.dataset.on = String(j === a);
        c.inert = j !== a;
      });
      ticks.forEach((t, j) =>
        t.style.setProperty("--fill", String(j < a ? 1 : j === a ? (step + 1) / ACTS[a].steps.length : 0)),
      );
      if (hud) hud.dataset.on = String(a >= 0);
      if (a < 0) return;
      const card = caps[a];
      const panels = Array.from(card.querySelectorAll<HTMLElement>("[data-step]"));
      panels.forEach((p, j) => {
        p.dataset.on = String(j === step);
        p.inert = j !== step;
      });
      card.querySelectorAll<HTMLElement>("[data-dot]").forEach((d, j) => {
        d.dataset.state = j < step ? "done" : j === step ? "on" : "next";
      });
      if (count) count.textContent = `${String(a + 1).padStart(2, "0")} / ${String(ACTS.length).padStart(2, "0")}`;
      if (chapterEl) chapterEl.textContent = ACTS[a].chapter;
      const h = panels[step]?.querySelector("h3");
      if (h) {
        h.classList.remove("focus-in");
        void (h as HTMLElement).offsetWidth;
        h.classList.add("focus-in");
        window.clearTimeout(focusTimer);
        focusTimer = window.setTimeout(() => h.classList.remove("focus-in"), 900);
      }
    };

    measure();
    apply();
    show(-1, -1);

    loadMotion().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const ctx = gsap.context(() => {
        const later = { immediateRender: false };
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: apply,
          scrollTrigger: {
            trigger: stage,
            start: `top ${HEADER}px`,
            end: () => `+=${Math.round(window.innerHeight * 10)}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            onRefreshInit: measure,
            onUpdate: (self) => {
              const t = self.progress * TOTAL;
              let a = -1;
              let step = -1;
              ACTS.forEach((act, i) =>
                act.steps.forEach((st, j) => {
                  if (t >= st.at) {
                    a = i;
                    step = j;
                  }
                }),
              );
              show(a, step);
              el.style.setProperty("--hint", clamp(1 - self.progress / 0.012).toFixed(3));
            },
          },
        });
        tl.to(st, { zin: 0, duration: 1.4 }, 0.4)
          .to(st, { cur: 1, duration: 0.6 }, 2)
          .to(st, { click: 1, duration: 0.15 }, 2.6)
          .to(st, { tab: 1, duration: 0.45 }, 2.75)
          .fromTo(st, { zin: 0 }, { zin: 1, duration: 1.1, ...later }, 3.4)
          .to(st, { chart: 1, duration: 0.7 }, 4.5)
          .fromTo(st, { z: 1 }, { z: 2, duration: 1.1, ...later }, 5.3)
          .to(st, { move: 3, duration: 1.6, ease: "power1.inOut" }, 6.4)
          .to(st, { open: 1, duration: 0.4 }, 8)
          .fromTo(st, { z: 2 }, { z: 3, duration: 1.1, ...later }, 8.4)
          .to(st, { try1: 1, duration: 0.4 }, 9.5)
          .to(st, { fail: 1, duration: 0.4 }, 10.2)
          .to(st, { try2: 1, duration: 0.35 }, 10.65)
          .to(st, { ok: 1, duration: 0.3 }, 11.2)
          .fromTo(st, { z: 3 }, { z: 4, duration: 1.1, ...later }, 11.6)
          .to(st, { flow: 1, duration: 1.2 }, 12.7)
          .fromTo(st, { z: 4 }, { z: 5, duration: 1.1, ...later }, 13.9)
          .to(st, { notify: 1, duration: 0.6 }, 15)
          .fromTo(st, { z: 5 }, { z: 6, duration: 1.1, ...later }, 15.7)
          .to(st, { orbit: 1, duration: 1.6 }, 16.8)
          .fromTo(st, { zin: 1 }, { zin: 0, duration: 1.1, ...later }, 18.4)
          .to(st, { pull: 1, duration: 0.9 }, 19.5)
          .to(st, { holo: 1, duration: 1.1 }, 19.9)
          .to(st, { arcs: 1, duration: 1 }, 20.6)
          .to(st, { crown: 1, duration: 0.8 }, 21.3)
          .to(st, { spin: 1, duration: 3.5 }, 19.9)
          .to(st, { holoOut: 1, duration: 0.4 }, 22.6)
          .to(st, { off: 1, duration: 0.3 }, 22.9)
          .to(st, { shut: 1, duration: 1.3 }, 23)
          .set({}, {}, TOTAL);
      }, el);

      const skip = el.querySelector<HTMLButtonElement>(".lt-skip");
      const onSkip = () => {
        const trig = ScrollTrigger.getAll().find((t) => t.trigger === stage);
        if (trig) window.scrollTo({ top: trig.end + 2, behavior: "auto" });
      };
      skip?.addEventListener("click", onSkip);
      requestAnimationFrame(() => ScrollTrigger.refresh());
      revert = () => {
        skip?.removeEventListener("click", onSkip);
        ctx.revert();
      };
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(sharpRaf);
      screen.style.willChange = "";
      revert();
    };
  }, [film]);

  return (
    <div ref={root} className="lt" data-tab="site">
      <div className="lt-stage">
        <div className="lt-deco lt-space" aria-hidden="true">
          <svg className="lt-stars" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
            {STARS.map((st, i) => (
              <circle
                key={i}
                cx={st.x}
                cy={st.y}
                r={st.r}
                opacity={st.o}
                className={st.tw ? "tw" : undefined}
                style={st.tw ? { animationDelay: `${st.d.toFixed(2)}s` } : undefined}
              />
            ))}
          </svg>
          <div className="lt-aurora" />
          <svg className="lt-planet" viewBox="0 0 1000 300" preserveAspectRatio="none">
            <defs>
              <linearGradient id="lt-air" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#1fb6c9" stopOpacity="0.15" />
                <stop offset="0.5" stopColor="#f0d68a" stopOpacity="0.9" />
                <stop offset="1" stopColor="#1fb6c9" stopOpacity="0.15" />
              </linearGradient>
              <filter id="lt-air-blur" x="-10%" y="-200%" width="120%" height="500%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
              <clipPath id="lt-ground">
                <path d="M0,120 Q500,-10 1000,120 L1000,300 L0,300 Z" />
              </clipPath>
              <linearGradient id="lt-ground-fade" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="1" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <mask id="lt-ground-mask" maskContentUnits="userSpaceOnUse">
                <rect x="0" y="40" width="1000" height="260" fill="url(#lt-ground-fade)" />
              </mask>
            </defs>
            <path d="M0,120 Q500,-10 1000,120" className="lt-planet-air" filter="url(#lt-air-blur)" />
            <path d="M0,120 Q500,-10 1000,120 L1000,300 L0,300 Z" className="lt-planet-body" />
            <g clipPath="url(#lt-ground)" mask="url(#lt-ground-mask)" className="lt-planet-grid">
              {[1, 2, 3, 4, 5, 6, 7].map((k) => {
                const dy = k * k * 2.4 + k * 9;
                return <path key={`a${k}`} d={`M0,${120 + dy} Q500,${-10 + dy * 1.5} 1000,${120 + dy}`} vectorEffect="non-scaling-stroke" />;
              })}
              {Array.from({ length: 23 }, (_, i) => (
                <path key={`m${i}`} d={`M500,-60 L${500 + (i - 11) * 120},300`} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
            <path d="M0,120 Q500,-10 1000,120" className="lt-planet-rim" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className="lt-cam">
          <div className="lt-world">
            <div className="lt-deco lt-shadow" aria-hidden="true" />
            <div className="lt-deco lt-base" aria-hidden="true">
              <div className="lt-hinge" />
              <Keyboard className="lt-keys" />
              <div className="lt-pad" />
              <div className="lt-front" />
            </div>
            <div className="lt-lid">
              <div className="lt-deco lt-back" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/logo-hero-640.webp" alt="" width={640} height={777} loading="lazy" />
              </div>
              <div className="lt-face">
                <span className="lt-deco lt-cam-dot" aria-hidden="true" />
                <div className="lt-screen">
                  <div className="lt-scaler">
                    <div className="lt-deco lt-chrome" aria-hidden="true">
                      <span className="lt-dots">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="lt-tab lt-tab-site">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/brand/logo-mark.webp" alt="" width={128} height={128} loading="lazy" />
                        Vrajrani Solutions
                      </span>
                      <span className="lt-tab lt-tab-erp">
                        <b className="lt-fav" />
                        Vrajrani ERP
                      </span>
                      <span className="lt-plus">+</span>
                      <span className="lt-address">
                        <span className="lt-arrows">‹ › ↻</span>
                        <span className="lt-url">
                          <span className="lt-url-site">vrajranisolutions.com</span>
                          <span className="lt-url-erp">erp.vrajranisolutions.com/dashboard</span>
                        </span>
                      </span>
                    </div>
                    <div className="lt-deco lt-sitebar" aria-hidden="true">
                      <span className="lt-sb-in">
                        <span className="lt-sb-logo">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/brand/logo-mark.webp" alt="" width={128} height={128} loading="lazy" />
                          <span className="lt-sb-name">
                            <span className="brand-gold">VRAJRANI</span>
                            <small className="brand-gold-small">SOLUTIONS</small>
                          </span>
                        </span>
                        <span className="lt-sb-nav">
                          <span>Services</span>
                          <span>Odoo</span>
                          <span>About</span>
                          <span>Contact</span>
                          <b>Book a consultation</b>
                        </span>
                      </span>
                    </div>
                    <div className="lt-deco lt-erpbar" aria-hidden="true">
                      <span className="lt-erpbar-logo">
                        Vrajrani <b>ERP</b>
                      </span>
                      <span className="lt-erpbar-search">Search orders, products, people</span>
                    </div>
                    <div className="lt-content">{children}</div>
                    <div className="lt-erp" aria-hidden="true">
                      {film && <StoryStage s={{ ...ERP_START, z: 1 }} film className="h-full w-full" />}
                    </div>
                    <svg className="lt-deco lt-cursor" viewBox="0 0 24 34" aria-hidden="true">
                      <path d="M2 2V28L9 21L14 32L18 30L13 19H22Z" fill="#fff" stroke="#14181d" strokeWidth="2" strokeLinejoin="round" />
                    </svg>
                    <span className="lt-deco lt-ripple" aria-hidden="true" />
                    <span className="lt-deco lt-off" aria-hidden="true" />
                    <span className="lt-deco lt-glare" aria-hidden="true" />
                  </div>
                </div>
                <span className="lt-deco lt-brand" aria-hidden="true">
                  Vrajrani
                </span>
              </div>
            </div>
          </div>
        </div>

        <svg className="lt-deco lt-holo" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="lt-beam" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#e8c877" stopOpacity=".55" />
              <stop offset="1" stopColor="#1fb6c9" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="lt-globe">
              <stop offset="0" stopColor="#1fb6c9" stopOpacity=".26" />
              <stop offset=".72" stopColor="#1d2f8f" stopOpacity=".24" />
              <stop offset="1" stopColor="#e8c877" stopOpacity=".38" />
            </radialGradient>
            <linearGradient id="lt-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6dc8e" />
              <stop offset=".5" stopColor="#d4a23a" />
              <stop offset="1" stopColor="#8a6418" />
            </linearGradient>
          </defs>
          <polygon data-h="beam" points="0,0 0,0 0,0 0,0" fill="url(#lt-beam)" opacity="0" />
          <g data-h="globe" opacity="0">
            <circle r="100" fill="url(#lt-globe)" />
            <circle r="100" fill="none" stroke="#e8c877" strokeWidth="1.6" strokeOpacity=".85" />
            <g fill="none" stroke="#7fd8e6" strokeOpacity=".35" strokeWidth=".8">
              {MERIDIANS.map((m) => (
                <ellipse key={m} data-mer cx="0" cy="0" rx="100" ry="100" />
              ))}
              {PARALLELS.map((p) => (
                <ellipse key={p} cx="0" cy={(-100 * Math.sin(p)).toFixed(1)} rx={(100 * Math.cos(p)).toFixed(1)} ry={(18 * Math.cos(p)).toFixed(1)} />
              ))}
            </g>
            <g fill="#e8c877">
              {DOTS.map((_, i) => (
                <circle key={i} data-dot r="1.2" />
              ))}
            </g>
            <g fill="none" stroke="#f6dc8e" strokeWidth="1.5" strokeLinecap="round">
              {LINKS.map((_, i) => (
                <path key={i} data-arc pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
              ))}
            </g>
            {NODES.map((n) => (
              <g key={n.label} data-node>
                <circle r="7.5" fill="none" stroke="#e8c877" strokeOpacity=".6" />
                <circle r="3.6" fill="#fff3c8" />
                <text x="10" y="4" fontSize="10" fill="#fcf2e1" style={{ fontFamily: "var(--font-jetbrains), monospace" }}>
                  {n.label}
                </text>
              </g>
            ))}
          </g>
        </svg>
        {/* The crown from our logo, settling on the world. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="lt-deco lt-crown" src="/brand/crown.webp" alt="" width={342} height={212} loading="lazy" aria-hidden="true" />

        <div className="lt-ui lt-caps">
          <div className="lt-acts">
            {ACTS.map((act) => (
              <article
                key={act.chapter}
                data-cap
                data-on="false"
                className="j-cap lt-act rounded-3xl border border-gold-light/35 bg-[#050b24]/80 p-8 text-cream shadow-xl backdrop-blur-md"
              >
                <div className="flex items-center gap-3">
                  <Emblem kind={act.emblem} className="size-11 shrink-0" />
                  <p className="font-display text-xl italic text-gold-light">{act.chapter}</p>
                </div>
                <ol className="lt-rail" aria-label={`${act.chapter}, steps`}>
                  {act.steps.map((st) => (
                    <li key={st.label} data-dot data-state="next">
                      {st.label}
                    </li>
                  ))}
                </ol>
                <div className="lt-steps">
                  {act.steps.map((st) => (
                    <div key={st.label} data-step data-on="false" className="lt-step">
                      <h3 className="font-display text-4xl font-semibold leading-[1.05]">{st.title}</h3>
                      <p className="mt-4 text-lg leading-8 opacity-85">{st.text}</p>
                      <div className="mt-6">
                        <StoryCta cta={st.cta} />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="lt-ui lt-hud" data-on="false">
          <div className="flex items-center gap-4 font-mono text-[12px] text-white/90 mix-blend-difference">
            <span data-count>01 / 03</span>
            <div className="flex flex-1 gap-1.5" aria-hidden="true">
              {ACTS.map((a) => (
                <span key={a.chapter} data-tick className="lt-tick">
                  <i />
                </span>
              ))}
            </div>
            <span data-chapter className="min-w-32 text-right">
              {ACTS[0].chapter}
            </span>
          </div>
        </div>

        <div className="lt-ui lt-hint" aria-hidden="true">
          <span className="lt-mouse" />
          Scroll to step inside
        </div>
        <button type="button" className="lt-ui lt-skip">
          Skip the story
        </button>
      </div>
    </div>
  );
}
