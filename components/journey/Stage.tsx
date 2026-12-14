import { useId } from "react";
import type { ReactNode } from "react";

/* One night in Vraj, drawn as a living Pichwai painting.

   Dusk on the Yamuna: lamps drift apart. A flute calls and they rise into a
   ring around the full moon. A lotus blooms inside the ring. A peacock feather
   settles over it, and through its eye we reach the night sky of intelligence.
   A painted map of Vraj joins every shrine along one river. At dawn the crown,
   the feather and the flute come together, as in the logo.

   No figures are drawn, only the symbols. Everything on screen comes from one
   State object: React draws still pictures from it, and the scrolling film
   moves the same numbers and calls paint() to update the drawing. */

export type State = {
  drift: number; moon: number; night: number;
  flute: number; call: number; ring: number;
  bloom: number; roots: number;
  feather: number; zoom: number; pupil: number; aiBg: number; ai: number; pulse: number;
  map: number; river: number; stations: number; routes: number; flow: number;
  dawn: number; crown: number; rays: number;
};

export const START: State = {
  drift: 0, moon: 0, night: 0, flute: 0, call: 0, ring: 0, bloom: 0, roots: 0,
  feather: 0, zoom: 0, pupil: 0, aiBg: 0, ai: 0, pulse: 0,
  map: 0, river: 0, stations: 0, routes: 0, flow: 0, dawn: 0, crown: 0, rays: 0,
};
const CALL: State = { ...START, drift: 1, moon: 1, night: 1, flute: 1, call: 1, ring: 1 };
const BLOOM: State = { ...CALL, bloom: 1, roots: 1 };
const EYE: State = { ...BLOOM, feather: 1, zoom: 1, pupil: 1, aiBg: 1, ai: 1, pulse: 0.3 };
const RIVER: State = { ...EYE, map: 1, river: 1, stations: 1, routes: 1, flow: 0.3 };
const DAWN: State = { ...RIVER, dawn: 1, crown: 1, rays: 0.2 };

/* The finished look of each chapter, used for still pictures. */
export const STATES: State[] = [{ ...START, drift: 0.45, moon: 0.4, night: 0.15 }, CALL, BLOOM, EYE, RIVER, DAWN];

/* ---------- helpers ---------- */

type P = { x: number; y: number };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const r1 = (n: number) => Math.round(n * 10) / 10;
const f3 = (n: number) => n.toFixed(3);

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function quad(a: P, b: P, c: P, t: number): P {
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y };
}
function cubic(a: P, b: P, c: P, d: P, t: number): P {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
}
// Two joined cubic curves: [p0, c1, c2, p1, c3, c4, p2].
function cubic2(p: P[], t: number) {
  return t < 0.5 ? cubic(p[0], p[1], p[2], p[3], t * 2) : cubic(p[3], p[4], p[5], p[6], t * 2 - 1);
}
const d2 = (p: P[]) =>
  `M${p[0].x} ${p[0].y}C${p[1].x} ${p[1].y} ${p[2].x} ${p[2].y} ${p[3].x} ${p[3].y}C${p[4].x} ${p[4].y} ${p[5].x} ${p[5].y} ${p[6].x} ${p[6].y}`;

const MONO = { fontFamily: "var(--font-mono), monospace" };

/* ---------- the land: dusk on the Yamuna ---------- */

const C: P = { x: 1110, y: 400 }; // the full moon, and the centre of the ring
const HORIZON = 520;
const RING_R = 230;
const moonY = (s: State) => lerp(660, C.y, easeOut(s.moon));

type Sky = { kind: "temple" | "chhatri" | "tree"; x: number; w: number; h: number; b?: number };
const SKYLINE: Sky[] = [
  { kind: "tree", x: 10, w: 70, h: 90 },
  { kind: "temple", x: 80, w: 86, h: 170 },
  { kind: "chhatri", x: 190, w: 64, h: 88 },
  { kind: "tree", x: 270, w: 60, h: 70 },
  { kind: "tree", x: 320, w: 76, h: 96 },
  { kind: "temple", x: 410, w: 70, h: 128 },
  { kind: "chhatri", x: 500, w: 58, h: 80 },
  { kind: "tree", x: 570, w: 64, h: 84 },
  { kind: "temple", x: 650, w: 118, h: 232 },
  { kind: "tree", x: 790, w: 70, h: 92 },
  { kind: "chhatri", x: 870, w: 76, h: 96 },
  { kind: "tree", x: 960, w: 56, h: 74 },
  { kind: "temple", x: 1010, w: 78, h: 150 },
  { kind: "tree", x: 1100, w: 60, h: 70 },
  { kind: "chhatri", x: 1170, w: 62, h: 82 },
  { kind: "temple", x: 1250, w: 100, h: 205 },
  { kind: "tree", x: 1365, w: 70, h: 90 },
  { kind: "tree", x: 1420, w: 54, h: 66 },
  { kind: "temple", x: 1470, w: 74, h: 140 },
  { kind: "chhatri", x: 1550, w: 56, h: 78 },
];

function Temple({ x, w, h, b = HORIZON + 4 }: Sky) {
  const top = b - h;
  const pl = b - h * 0.24;
  return (
    <>
      <rect x={x} y={pl} width={w} height={h * 0.24} />
      <path
        d={`M${x + w * 0.12} ${pl}C${x + w * 0.12} ${b - h * 0.62} ${x + w * 0.36} ${top + h * 0.08} ${x + w / 2} ${top + h * 0.05}C${x + w * 0.64} ${top + h * 0.08} ${x + w * 0.88} ${b - h * 0.62} ${x + w * 0.88} ${pl}Z`}
      />
      <ellipse cx={x + w / 2} cy={top + h * 0.04} rx={w * 0.13} ry={Math.max(3, h * 0.025)} />
      <rect x={x + w / 2 - 1.2} y={top - 26} width="2.4" height="26" />
      <path d={`M${x + w / 2 + 1} ${top - 26}l18 6-18 6Z`} fill="#e8743a" stroke="none" />
      {[0.3, 0.5, 0.7].map((f) => (
        <rect key={f} x={x + w * f - 3} y={pl + h * 0.07} width="6" height="9" fill="#f6c15a" stroke="none" opacity=".85" />
      ))}
    </>
  );
}
function Chhatri({ x, w, h, b = HORIZON + 4 }: Sky) {
  const dome = b - h * 0.55;
  return (
    <>
      <rect x={x} y={b - 10} width={w} height="10" />
      {[0, 0.45, 0.9].map((f) => (
        <rect key={f} x={x + w * f} y={dome} width={w * 0.1} height={b - 10 - dome} />
      ))}
      <rect x={x - 4} y={dome - 6} width={w + 8} height="8" />
      <path d={`M${x} ${dome - 6}A${w / 2} ${h * 0.4} 0 0 1 ${x + w} ${dome - 6}Z`} />
      <rect x={x + w / 2 - 1.5} y={dome - 6 - h * 0.4 - 14} width="3" height="14" />
    </>
  );
}
function Tree({ x, w, h, b = HORIZON + 4 }: Sky) {
  return (
    <>
      <rect x={x + w / 2 - 3} y={b - h * 0.45} width="6" height={h * 0.45} />
      <circle cx={x + w * 0.5} cy={b - h * 0.62} r={w * 0.32} />
      <circle cx={x + w * 0.28} cy={b - h * 0.5} r={w * 0.24} />
      <circle cx={x + w * 0.72} cy={b - h * 0.48} r={w * 0.25} />
    </>
  );
}
const SHAPES = { temple: Temple, chhatri: Chhatri, tree: Tree };

const SCENERY = (() => {
  const rand = rng(29);
  return {
    stars: Array.from({ length: 90 }).map(() => ({ x: rand() * 1600, y: rand() * 480, r: 0.6 + rand() * 1.4, o: 0.3 + rand() * 0.6 })),
    shimmer: Array.from({ length: 42 }).map(() => {
      const y = 540 + rand() * 350;
      return { x: rand() * 1600, y, w: 20 + rand() * 46 };
    }),
    reflect: Array.from({ length: 17 }).map((_, j) => ({ y: 545 + j * 20, w: 60 - j * 2.6 + (j % 2) * 12 })),
  };
})();

/* ---------- the lamps ---------- */

const LAMP_LABELS = ["Sales", "Stock", "Accounts", "Purchase", "Payroll", "Website", "Projects", "Reports"];
const FLUTE_MOUTH: P = { x: 1470, y: 835 };
const LAMPS = (() => {
  const rand = rng(9);
  const homes: P[] = [];
  let guard = 0;
  while (homes.length < 8 && guard++ < 6000) {
    const p = { x: 820 + rand() * 600, y: 585 + rand() * 175 };
    if (homes.some((h) => Math.hypot(h.x - p.x, (h.y - p.y) * 1.7) < 130)) continue;
    homes.push(p);
  }
  while (homes.length < 8) homes.push({ x: 820 + homes.length * 90, y: 640 + (homes.length % 2) * 120 });
  const slots = Array.from({ length: 8 }).map((_, k) => {
    const a = ((-90 + k * 45) * Math.PI) / 180;
    return { x: C.x + Math.cos(a) * RING_R, y: C.y + Math.sin(a) * RING_R, a };
  });
  const hs = [...homes].sort((p, q) => p.x - q.x);
  const ss = [...slots].sort((p, q) => p.x - q.x || p.y - q.y);
  const dist = hs.map((h) => Math.hypot(h.x - FLUTE_MOUTH.x, h.y - FLUTE_MOUTH.y));
  const order = [...dist].sort((a, b) => a - b);
  return hs.map((h, i) => {
    const dx = h.x - 1160;
    const dy = h.y - 700;
    const d = Math.hypot(dx, dy) || 1;
    return { home: h, dir: { x: dx / d, y: dy / d }, slot: ss[i], rank: order.indexOf(dist[i]) / 7, label: LAMP_LABELS[i] };
  });
})();

function lampAttr(i: number, s: State) {
  const L = LAMPS[i];
  const ph = s.drift * Math.PI * 2;
  const p0 = {
    x: L.home.x + L.dir.x * s.drift * 70 + Math.sin(i * 1.9 + ph) * 6,
    y: L.home.y + L.dir.y * s.drift * 40 + Math.cos(i * 1.3 + ph) * 4,
  };
  const li = ease(clamp(s.call * 1.7 - L.rank * 0.7));
  const p1 = { x: (p0.x + L.slot.x) / 2 + (i % 2 ? 90 : -90), y: Math.min(p0.y, L.slot.y) - 160 };
  const p = quad(p0, p1, L.slot, li);
  const ca = Math.cos(L.slot.a);
  const sa = Math.sin(L.slot.a);
  const ox = lerp(0, ca * 46, li);
  const oy = lerp(42, sa * 48 + (sa < -0.5 ? -6 : sa > 0.5 ? 16 : 6), li);
  const anchor: "start" | "middle" | "end" = li < 0.5 ? "middle" : ca > 0.3 ? "start" : ca < -0.3 ? "end" : "middle";
  return {
    transform: `translate(${r1(p.x)} ${r1(p.y)}) scale(${f3(lerp(1, 1.15, li))})`,
    lx: r1(p.x + ox),
    ly: r1(p.y + oy),
    anchor,
    refl: f3(1 - clamp(li * 4)),
  };
}

/* ---------- the flute's call ---------- */

const fluteT = (s: State) => `translate(1150 ${r1(845 + (1 - s.flute) * 50)}) rotate(-4)`;
const STRANDS: P[][] = [
  [{ x: 1260, y: 828 }, { x: 1340, y: 700 }, { x: 1520, y: 640 }, { x: 1420, y: 540 }, { x: 1320, y: 440 }, { x: 1200, y: 380 }, { x: 1273, y: 237 }],
  [{ x: 1090, y: 830 }, { x: 1020, y: 710 }, { x: 860, y: 650 }, { x: 950, y: 540 }, { x: 1040, y: 430 }, { x: 1000, y: 330 }, { x: 947, y: 237 }],
  [{ x: 1180, y: 826 }, { x: 1220, y: 720 }, { x: 1100, y: 640 }, { x: 1140, y: 540 }, { x: 1180, y: 440 }, { x: 1060, y: 300 }, { x: 1110, y: 170 }],
];
const reveal = (s: State) => clamp(s.call * 1.3);
function noteAttr(k: number, d: number, s: State) {
  const t = (s.call * 1.5 + k * 0.21 + d * 0.5) % 1;
  const p = cubic2(STRANDS[k], t);
  return { cx: r1(p.x), cy: r1(p.y), opacity: t <= reveal(s) ? "1" : "0" };
}

/* ---------- the lotus ---------- */

const PETALS = [
  { n: 10, h: 178, w: 60, off: 0, delay: 0, base: "#fbe3ea", tip: "#d9577f" },
  { n: 8, h: 140, w: 50, off: 22.5, delay: 0.08, base: "#fff3f6", tip: "#e9809f" },
  { n: 6, h: 96, w: 40, off: 0, delay: 0.16, base: "#fffafb", tip: "#f2a6bd" },
];
const petalD = (h: number, w: number) =>
  `M0 0C${-w} ${r1(-h * 0.35)} ${r1(-w * 0.62)} ${r1(-h * 0.86)} 0 ${-h}C${r1(w * 0.62)} ${r1(-h * 0.86)} ${w} ${r1(-h * 0.35)} 0 0Z`;
const norm = (a: number) => {
  const x = ((a % 360) + 360) % 360;
  return x > 180 ? x - 360 : x;
};
function petalAttr(L: number, i: number, s: State) {
  const layer = PETALS[L];
  const e = ease(clamp((s.bloom - 0.25 - layer.delay) / 0.6));
  const a = lerp((i - (layer.n - 1) / 2) * 5, norm((i * 360) / layer.n + layer.off), e);
  return `rotate(${r1(a)}) scale(${f3(lerp(0.5, 1, e))})`;
}
function lotusPos(s: State) {
  const k = easeOut(clamp(s.bloom * 1.6));
  return { x: lerp(1110, C.x, k), y: lerp(800, C.y, k) };
}
const podScale = (s: State) => ease(clamp((s.bloom - 0.45) / 0.5));

/* ---------- the peacock feather ---------- */

const FROT = 16;
const RAD = (FROT * Math.PI) / 180;
const EYE_Y = -590;
const ZMAX = 4.2;
const FB = { x: C.x - 590 * Math.sin(RAD), y: C.y + 590 * Math.cos(RAD) }; // base, with the eye on the moon
function featherPose(f: number) {
  const p = easeOut(f);
  const x = lerp(1560, FB.x, p) + Math.sin(p * Math.PI * 2.5) * 80 * (1 - p);
  const y = lerp(-420, FB.y, p);
  const r = lerp(-40, FROT, p) + Math.sin(p * Math.PI * 3) * 12 * (1 - p);
  return `translate(${r1(x)} ${r1(y)}) rotate(${r1(r)})`;
}
const camT = (z: number) =>
  `translate(${C.x} ${C.y}) scale(${Math.pow(ZMAX, z).toFixed(4)}) translate(${-C.x} ${-C.y})`;

const BARBS = (() => {
  const rand = rng(3);
  const out: { d: string; c: string; w: number }[] = [];
  const N = 64;
  for (const side of [-1, 1]) {
    for (let k = 0; k < N; k++) {
      const t = 0.04 + (k / (N - 1)) * 0.93;
      const y = -760 * t;
      const grow = clamp((t - 0.05) / 0.65);
      const shrink = clamp((t - 0.9) / 0.1);
      const L = (60 + 170 * Math.sin((grow * Math.PI) / 2)) * (1 - shrink * 0.55) * (0.92 + rand() * 0.16);
      const wob = (rand() - 0.5) * 18;
      out.push({
        d: `M0 ${r1(y)}Q${r1(side * L * 0.55)} ${r1(y - L * 0.22 + wob)} ${r1(side * L)} ${r1(y - L * 0.58)}`,
        c: t < 0.35 ? "#c9b25a" : t < 0.6 ? (k % 3 ? "#8fae45" : "#c9b25a") : k % 4 === 0 ? "#2ec4a8" : "#3aa57a",
        w: t < 0.35 ? 1.1 : 1.7,
      });
    }
  }
  return out;
})();

/* ---------- the night of intelligence ---------- */

const NET = (() => {
  const rand = rng(41);
  const nodes: { x: number; y: number; label?: string; anchor?: "start" | "end" }[] = [
    { x: 1150, y: 440 },
    { x: 900, y: 250, label: "Forecasts" },
    { x: 1380, y: 210, label: "Assistants", anchor: "end" },
    { x: 1480, y: 540, label: "Document reading", anchor: "end" },
    { x: 960, y: 660, label: "Smart search" },
    { x: 1300, y: 720, label: "Alerts", anchor: "end" },
  ];
  let guard = 0;
  while (nodes.length < 38 && guard++ < 5000) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand());
    const x = 1150 + Math.cos(a) * 400 * r;
    const y = 440 + Math.sin(a) * 320 * r;
    if (nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 62)) continue;
    nodes.push({ x, y });
  }
  const links: [number, number][] = [];
  nodes.forEach((n, i) => {
    nodes
      .map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) }))
      .filter((o) => o.j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 2)
      .forEach(({ j }) => {
        if (!links.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) links.push([i, j]);
      });
  });
  for (let k = 1; k <= 5; k++) links.push([0, k]);
  const stars = Array.from({ length: 90 }).map(() => ({ x: rand() * 1600, y: rand() * 900, r: 0.6 + rand() * 1.4, o: 0.3 + rand() * 0.6 }));
  return { nodes, links, stars };
})();
const PULSES = Array.from({ length: 10 }).map((_, j) => NET.links[(j * 7 + 3) % NET.links.length]);
function pulseAttr(j: number, s: State) {
  const [a, b] = PULSES[j];
  const t = (s.pulse * 3 + j * 0.137) % 1;
  return { cx: r1(lerp(NET.nodes[a].x, NET.nodes[b].x, t)), cy: r1(lerp(NET.nodes[a].y, NET.nodes[b].y, t)) };
}

/* ---------- the painted map of Vraj ---------- */

const RIVER_PTS: P[] = [
  { x: 1120, y: -40 }, { x: 960, y: 120 }, { x: 1330, y: 300 }, { x: 1150, y: 440 },
  { x: 970, y: 580 }, { x: 1000, y: 700 }, { x: 1240, y: 940 },
];
const RIVER_D = d2(RIVER_PTS);
const ISLAND: P = { x: 1150, y: 440 };
const STATIONS = [
  { x: 880, y: 190, label: "Website" },
  { x: 1420, y: 175, label: "Android app" },
  { x: 1470, y: 440, label: "Payments" },
  { x: 1420, y: 715, label: "Bank feeds" },
  { x: 890, y: 725, label: "Marketplace" },
  { x: 845, y: 455, label: "Messaging" },
];
const ROUTES = STATIONS.map((st, k) => {
  const dx = st.x - ISLAND.x;
  const dy = st.y - 26 - ISLAND.y;
  const d = Math.hypot(dx, dy);
  const ux = dx / d;
  const uy = dy / d;
  const p0 = { x: ISLAND.x + ux * 66, y: ISLAND.y + uy * 66 };
  const p2 = { x: st.x - ux * 34, y: st.y - 26 - uy * 34 };
  const sg = k % 2 ? 1 : -1;
  const p1 = { x: (p0.x + p2.x) / 2 - uy * 70 * sg, y: (p0.y + p2.y) / 2 + ux * 70 * sg };
  return { p0, p1, p2, d: `M${r1(p0.x)} ${r1(p0.y)}Q${r1(p1.x)} ${r1(p1.y)} ${r1(p2.x)} ${r1(p2.y)}` };
});
function stationAttr(k: number, s: State) {
  const e = easeOut(clamp(s.stations * 1.6 - k * 0.12));
  const st = STATIONS[k];
  return { transform: `translate(${st.x} ${st.y}) scale(${f3(lerp(0.6, 1, e))})`, opacity: f3(e) };
}
function lightAttr(k: number, d: number, s: State) {
  const R = ROUTES[k];
  const base = (s.flow * 2 + k * 0.13) % 1;
  const t = d === 0 ? base : 1 - ((base + 0.5) % 1);
  const p = quad(R.p0, R.p1, R.p2, t);
  return { cx: r1(p.x), cy: r1(p.y), opacity: s.routes > 0.98 ? "1" : "0" };
}
const MAP_DECO = (() => {
  const rand = rng(57);
  const waves = [0.2, 0.4, 0.6, 0.8, 0.2, 0.4, 0.6, 0.8].map((t, i) => {
    const p = i < 4 ? cubic(RIVER_PTS[0], RIVER_PTS[1], RIVER_PTS[2], RIVER_PTS[3], t) : cubic(RIVER_PTS[3], RIVER_PTS[4], RIVER_PTS[5], RIVER_PTS[6], t);
    return { x: p.x + (i % 2 ? 22 : -22), y: p.y };
  });
  const lotus = [0.3, 0.55, 0.9].map((t, i) => {
    const p = i === 0 ? cubic(RIVER_PTS[0], RIVER_PTS[1], RIVER_PTS[2], RIVER_PTS[3], t) : cubic(RIVER_PTS[3], RIVER_PTS[4], RIVER_PTS[5], RIVER_PTS[6], t);
    return { x: p.x + (i % 2 ? -26 : 26), y: p.y };
  });
  const trees = [
    [990, 330], [1022, 362], [1300, 610], [1328, 642], [830, 610], [1505, 575], [1510, 300], [1000, 845], [1370, 850], [800, 300],
  ];
  const butti = Array.from({ length: 120 }).map(() => ({ x: rand() * 1600, y: rand() * 900 }));
  return { waves, lotus, trees, butti };
})();

/* ---------- visibility ---------- */

function vis(s: State) {
  const fluteOut = 1 - clamp(s.bloom * 2.5);
  return {
    world: 1 - clamp(s.zoom * 1.15),
    flute: s.flute * fluteOut,
    melody: (s.call > 0 ? 1 : 0) * fluteOut,
    lotus: clamp(s.bloom * 6),
    feather: clamp(s.feather * 4) * (1 - s.aiBg),
    pupil: s.pupil > 0.001 && s.aiBg < 1 ? 1 : 0,
    aiBg: s.aiBg * (1 - s.map),
    ai: s.ai * (1 - s.map),
    map: s.map * (1 - s.dawn),
    dawn: s.dawn,
    crown: s.crown,
  };
}

/* ---------- pieces ---------- */

function Flute({ gold }: { gold: string }) {
  return (
    <>
      <rect x="-330" y="-16" width="660" height="32" rx="16" fill={gold} />
      <path d="M-316-8H316" stroke="#fff6d8" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" />
      {[-300, -287, 280, 293].map((x) => (
        <rect key={x} x={x} y="-16" width="6" height="32" fill="#6a4a10" />
      ))}
      <ellipse cx="-250" cy="0" rx="8" ry="5" fill="#3a2608" />
      {[-120, -70, -20, 30, 80, 130].map((x) => (
        <ellipse key={x} cx={x} cy="0" rx="7" ry="5" fill="#3a2608" />
      ))}
      <path d="M-322 16c-6 30 6 50-4 80M-314 16c2 26 12 46 6 76" stroke="#d8362b" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  );
}

function Crown({ gold, feather }: { gold: string; feather: string }) {
  return (
    <>
      <g transform="translate(-10 40) rotate(-18) scale(.82)">
        <Flute gold={gold} />
      </g>
      <use href={`#${feather}`} transform="translate(40 -140) rotate(14) scale(.38)" />
      <path d="M-170-6L-192-150-96-68 0-196 96-68 192-150 170-6Z" fill={gold} stroke="#8a6418" strokeWidth="3" strokeLinejoin="round" />
      <rect x="-176" y="-14" width="352" height="70" rx="10" fill={gold} stroke="#8a6418" strokeWidth="3" />
      <path d="M-160 8H160" stroke="#fff6d8" strokeOpacity=".6" strokeWidth="2" />
      <circle cx="-192" cy="-150" r="14" fill="#1f8a5b" stroke="#fff6d8" strokeWidth="2" />
      <circle cx="0" cy="-196" r="17" fill="#1d2f8f" stroke="#fff6d8" strokeWidth="2" />
      <circle cx="192" cy="-150" r="14" fill="#d8362b" stroke="#fff6d8" strokeWidth="2" />
      <ellipse cx="-100" cy="22" rx="14" ry="18" fill="#d8362b" />
      <ellipse cx="0" cy="22" rx="18" ry="22" fill="#1fa38f" />
      <ellipse cx="100" cy="22" rx="14" ry="18" fill="#1d2f8f" />
    </>
  );
}

function SmallLotus({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) scale(${s})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} d={petalD(32, 13)} transform={`rotate(${a})`} fill="#e9809f" stroke="#c8962e" strokeWidth="1" />
      ))}
      <circle r="8" fill="#e8c35a" />
    </g>
  );
}

/* ---------- the stage ---------- */

export function Stage({
  s,
  film = false,
  className,
  viewBox = "0 0 1600 900",
}: {
  s: State;
  film?: boolean;
  className?: string;
  viewBox?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (n: string) => `${n}-${uid}`;
  const url = (n: string) => `url(#${id(n)})`;
  const v = vis(s);
  const on = (o: number) => film || o > 0.001;
  const needFeather = film || v.feather > 0 || v.crown > 0;
  const lp = lotusPos(s);
  const k = Math.pow(ZMAX, s.zoom);

  const layer = (show: boolean, node: ReactNode) => (show ? node : null);

  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMaxYMid slice" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id("dusk")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16225f" />
          <stop offset=".42" stopColor="#4b3a86" />
          <stop offset=".74" stopColor="#c2697a" />
          <stop offset="1" stopColor="#f0a868" />
        </linearGradient>
        <linearGradient id={id("nightSky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#030820" />
          <stop offset=".6" stopColor="#0a1650" />
          <stop offset="1" stopColor="#16287a" />
        </linearGradient>
        <linearGradient id={id("water")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7e5a8c" />
          <stop offset=".25" stopColor="#2c3f94" />
          <stop offset="1" stopColor="#0b1550" />
        </linearGradient>
        <radialGradient id={id("moon")} cx=".45" cy=".42">
          <stop offset="0" stopColor="#fffbef" />
          <stop offset=".7" stopColor="#fbefc9" />
          <stop offset="1" stopColor="#efd9a0" />
        </radialGradient>
        <radialGradient id={id("halo")}>
          <stop offset="0" stopColor="#fff2c8" stopOpacity=".45" />
          <stop offset="1" stopColor="#fff2c8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("lampGlow")}>
          <stop offset="0" stopColor="#ffd98a" stopOpacity=".6" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("flame")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff8d8" />
          <stop offset=".5" stopColor="#ffd36a" />
          <stop offset="1" stopColor="#f08a2a" />
        </linearGradient>
        <linearGradient id={id("gold")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6dc8e" />
          <stop offset=".5" stopColor="#d4a23a" />
          <stop offset="1" stopColor="#8a6418" />
        </linearGradient>
        {PETALS.map((p, L) => (
          <linearGradient key={L} id={id(`pg${L}`)} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={p.base} />
            <stop offset="1" stopColor={p.tip} />
          </linearGradient>
        ))}
        {PETALS.map((p, L) => (
          <g key={L} id={id(`petal${L}`)}>
            <path d={petalD(p.h, p.w)} fill={url(`pg${L}`)} stroke="#c8962e" strokeWidth="1.3" />
            <path d={`M0-10V${r1(-p.h * 0.8)}`} stroke="#c9577a" strokeOpacity=".35" strokeWidth="1.2" />
          </g>
        ))}
        <radialGradient id={id("eyeHalo")}>
          <stop offset="0" stopColor="#b8c04a" />
          <stop offset="1" stopColor="#4f7428" />
        </radialGradient>
        <radialGradient id={id("eyeHeart")} cx=".45" cy=".4">
          <stop offset="0" stopColor="#3d66f0" />
          <stop offset="1" stopColor="#14227a" />
        </radialGradient>
        <radialGradient id={id("mapGlow")}>
          <stop offset="0" stopColor="#1d2f8f" stopOpacity=".9" />
          <stop offset="1" stopColor="#1d2f8f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("dawn")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbeed2" />
          <stop offset=".55" stopColor="#f6dca0" />
          <stop offset="1" stopColor="#fcf2e1" />
        </linearGradient>
        <radialGradient id={id("sun")}>
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset=".5" stopColor="#ffeab0" stopOpacity=".7" />
          <stop offset="1" stopColor="#ffeab0" stopOpacity="0" />
        </radialGradient>
        {needFeather && (
          <g id={id("feather")}>
            <path d="M0 0C8-250 10-500 0-770" stroke="#c8962e" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M0 0C8-250 10-500 0-770" stroke="#fff3c8" strokeWidth="1.5" fill="none" opacity=".7" />
            <g fill="none" strokeLinecap="round" opacity=".9">
              {BARBS.map((b, i) => (
                <path key={i} d={b.d} stroke={b.c} strokeWidth={b.w} />
              ))}
            </g>
            <ellipse cx="0" cy={EYE_Y} rx="120" ry="150" fill={url("eyeHalo")} />
            <ellipse cx="0" cy={EYE_Y} rx="96" ry="122" fill="#d9a93a" />
            <ellipse cx="0" cy={EYE_Y} rx="80" ry="102" fill="#9c6a22" />
            <ellipse cx="0" cy={EYE_Y} rx="66" ry="86" fill="#23a68f" />
            <ellipse cx="0" cy={EYE_Y} rx="46" ry="62" fill={url("eyeHeart")} />
            <ellipse cx="0" cy={EYE_Y} rx="26" ry="34" fill="#050b24" />
            <ellipse cx="-9" cy={EYE_Y - 14} rx="6" ry="9" fill="#fff" opacity=".4" />
          </g>
        )}
      </defs>

      {/* Dusk on the Yamuna */}
      {layer(
        on(v.world),
        <g data-k="world" opacity={v.world}>
          <rect width="1600" height="900" fill={url("dusk")} />
          <g data-k="night" opacity={s.night}>
            <rect width="1600" height="900" fill={url("nightSky")} />
            <g fill="#fff">
              {SCENERY.stars.map((t, i) => (
                <circle key={i} cx={r1(t.x)} cy={r1(t.y)} r={r1(t.r)} opacity={t.o} />
              ))}
            </g>
          </g>
          <g data-k="moon" transform={`translate(0 ${r1(moonY(s) - C.y)})`}>
            <circle cx={C.x} cy={C.y} r="300" fill={url("halo")} />
            <circle cx={C.x} cy={C.y} r="120" fill={url("moon")} />
            <circle cx={C.x - 34} cy={C.y - 22} r="16" fill="#e9d6a4" opacity=".45" />
            <circle cx={C.x + 30} cy={C.y + 30} r="11" fill="#e9d6a4" opacity=".4" />
          </g>
          <g fill="#0e1648" stroke="#c8962e" strokeOpacity=".35" strokeWidth="1">
            {SKYLINE.map((sh, i) => {
              const Shape = SHAPES[sh.kind];
              return <Shape key={i} {...sh} />;
            })}
          </g>
          <rect y={HORIZON} width="1600" height={900 - HORIZON} fill={url("water")} />
          <path d={`M0 ${HORIZON}H1600`} stroke="#e8c877" strokeOpacity=".45" />
          <rect data-k="riverNight" y={HORIZON} width="1600" height={900 - HORIZON} fill="#040a2a" opacity={f3(s.night * 0.6)} />
          <g data-k="moonRefl" opacity={f3(clamp(s.moon * 1.6) * 0.8)} stroke="#f6dca0" strokeWidth="3" strokeLinecap="round">
            {SCENERY.reflect.map((m) => (
              <path key={m.y} d={`M${r1(C.x - m.w)} ${m.y}H${r1(C.x + m.w)}`} opacity=".55" />
            ))}
          </g>
          <g stroke="#c9d6ff" strokeOpacity=".18" strokeLinecap="round" strokeWidth="2">
            {SCENERY.shimmer.map((m, i) => (
              <path key={i} d={`M${r1(m.x)} ${r1(m.y)}h${r1(m.w)}`} />
            ))}
          </g>

          {/* The ring of lamps around the moon */}
          <g data-k="ring" style={{ display: on(s.ring) ? undefined : "none" }}>
            <circle
              data-k="ringLine"
              cx={C.x}
              cy={C.y}
              r={RING_R}
              fill="none"
              stroke="#e8c877"
              strokeWidth="1.6"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={f3(1 - s.ring)}
              transform={`rotate(-90 ${C.x} ${C.y})`}
            />
            <circle data-k="ringDots" cx={C.x} cy={C.y} r={RING_R + 22} fill="none" stroke="#e8c877" strokeWidth="4" strokeLinecap="round" strokeDasharray="0 16" opacity={f3(s.ring * 0.8)} />
          </g>

          {layer(
            on(v.lotus),
            <g data-k="roots" stroke="#e8c877" strokeWidth="1.6" strokeOpacity=".8">
              {LAMPS.map((L, i) => {
                const dx = L.slot.x - C.x;
                const dy = L.slot.y - C.y;
                const d = Math.hypot(dx, dy);
                return (
                  <path
                    key={i}
                    data-root
                    d={`M${r1(C.x + (dx / d) * 40)} ${r1(C.y + (dy / d) * 40)}L${r1(C.x + (dx / d) * (RING_R - 24))} ${r1(C.y + (dy / d) * (RING_R - 24))}`}
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset={f3(1 - s.roots)}
                  />
                );
              })}
            </g>,
          )}

          {layer(
            on(v.lotus),
            <g data-k="lotus" transform={`translate(${r1(lp.x)} ${r1(lp.y)})`} opacity={f3(v.lotus)}>
              <circle r="210" fill={url("halo")} />
              {PETALS.map((p, L) => (
                <g key={L}>
                  {Array.from({ length: p.n }).map((_, i) => (
                    <use key={i} data-petal data-l={L} data-i={i} href={`#${id(`petal${L}`)}`} transform={petalAttr(L, i, s)} />
                  ))}
                </g>
              ))}
              <g data-k="pod" transform={`scale(${f3(podScale(s))})`}>
                {Array.from({ length: 16 }).map((_, j) => {
                  const a = (j * 22.5 * Math.PI) / 180;
                  return (
                    <path
                      key={j}
                      d={`M${r1(Math.cos(a) * 30)} ${r1(Math.sin(a) * 30)}L${r1(Math.cos(a) * 44)} ${r1(Math.sin(a) * 44)}`}
                      stroke="#e8b84a"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  );
                })}
                <circle r="30" fill="#e8c35a" stroke="#a67a1f" strokeWidth="2" />
                {[[0, 0], [12, -8], [-12, -8], [12, 9], [-12, 9], [0, -16], [0, 16]].map(([x, y], j) => (
                  <circle key={j} cx={x} cy={y} r="3.5" fill="#8a6418" />
                ))}
              </g>
            </g>,
          )}

          {/* Lamps: one for each part of the business */}
          {LAMPS.map((L, i) => {
            const a = lampAttr(i, s);
            return (
              <g key={i}>
                <g data-lamp transform={a.transform}>
                  <g data-refl opacity={a.refl}>
                    <path d="M-12 18h24M-8 26h16M-4 34h8" stroke="#f6c15a" strokeWidth="2.5" strokeLinecap="round" opacity=".6" />
                  </g>
                  <circle cy="-12" r="36" fill={url("lampGlow")} />
                  <path className="flame" style={{ animationDelay: `${-i * 0.37}s` }} d="M0-34C8-23 9-12 0-7C-9-12-8-23 0-34Z" fill={url("flame")} />
                  <path d="M-20-6H20C18 6 9 11 0 11C-9 11-18 6-20-6Z" fill="#b5542a" />
                  <path d="M-20-6H20" stroke="#e8c877" strokeWidth="2" />
                </g>
                <text
                  data-label
                  x={a.lx}
                  y={a.ly}
                  textAnchor={a.anchor}
                  fontSize="17"
                  fontWeight="600"
                  fill="#fcf2e1"
                  stroke="#0b1240"
                  strokeWidth="4"
                  paintOrder="stroke"
                  style={MONO}
                >
                  {L.label}
                </text>
              </g>
            );
          })}

          {/* Ghat steps in the foreground */}
          <path d="M0 760H380V790H470V820H560V850H650V880H740V900H0Z" fill="#0a1240" />
          <path d="M0 760H380M380 790H470M470 820H560M560 850H650M650 880H740" stroke="#c8962e" strokeOpacity=".5" fill="none" />
          <g fill="#0a1240" stroke="#c8962e" strokeOpacity=".4">
            <Chhatri kind="chhatri" x={150} w={90} h={130} b={764} />
          </g>

          {layer(
            on(v.flute),
            <g data-k="flute" transform={fluteT(s)} opacity={f3(v.flute)}>
              <ellipse cx="0" cy="30" rx="360" ry="16" fill="#e8c877" opacity=".15" />
              <Flute gold={url("gold")} />
            </g>,
          )}
          {layer(
            on(v.melody),
            <g data-k="melody" opacity={f3(v.melody)}>
              <g fill="none" stroke="#f6dc8e" strokeLinecap="round">
                {STRANDS.map((p, j) => (
                  <path key={j} data-strand d={d2(p)} pathLength={1} strokeDasharray="1" strokeDashoffset={f3(1 - reveal(s))} strokeWidth="2.4" opacity=".85" />
                ))}
              </g>
              <g fill="#fff3c8">
                {STRANDS.map((_, j) =>
                  [0, 1].map((d) => {
                    const a = noteAttr(j, d, s);
                    return <circle key={`${j}-${d}`} data-note cx={a.cx} cy={a.cy} r="4.5" opacity={a.opacity} />;
                  }),
                )}
              </g>
            </g>,
          )}
        </g>,
      )}

      {/* The peacock feather, and the dive into its eye */}
      {layer(
        on(v.feather),
        <g data-k="fcam" transform={camT(s.zoom)} opacity={f3(v.feather)}>
          <g data-k="fpose" transform={featherPose(s.feather)}>
            <use href={`#${id("feather")}`} />
          </g>
        </g>,
      )}
      {layer(
        on(v.pupil),
        <ellipse
          data-k="pupil"
          cx={C.x}
          cy={C.y}
          rx={r1(26 * k * (1 + s.pupil * 13))}
          ry={r1(34 * k * (1 + s.pupil * 13))}
          transform={`rotate(${FROT} ${C.x} ${C.y})`}
          fill="#050b24"
          opacity={v.pupil}
        />,
      )}

      {/* The night of intelligence */}
      {layer(
        on(v.aiBg),
        <g data-k="aiBg" opacity={f3(v.aiBg)}>
          <rect width="1600" height="900" fill={url("nightSky")} />
          <g fill="#fff">
            {NET.stars.map((t, i) => (
              <circle key={i} cx={r1(t.x)} cy={r1(t.y)} r={r1(t.r)} opacity={t.o} />
            ))}
          </g>
        </g>,
      )}
      {layer(
        on(v.ai),
        <g data-k="ai" opacity={f3(v.ai)}>
          <circle cx="1150" cy="440" r="230" fill="#1d2f8f" opacity=".32" />
          <circle cx="1150" cy="440" r="80" fill="none" stroke="#e8c877" strokeOpacity=".5" strokeDasharray="0 10" strokeWidth="3" strokeLinecap="round" />
          <circle cx="1150" cy="440" r="112" fill="none" stroke="#e8c877" strokeOpacity=".25" />
          <g stroke="#e8c877" strokeOpacity=".35" strokeWidth="1.3">
            {NET.links.map(([a, b], i) => (
              <path key={i} d={`M${r1(NET.nodes[a].x)} ${r1(NET.nodes[a].y)}L${r1(NET.nodes[b].x)} ${r1(NET.nodes[b].y)}`} />
            ))}
          </g>
          {NET.nodes.map((n, i) => (
            <g key={i}>
              {i === 0 ? (
                <>
                  <circle cx={n.x} cy={n.y} r="44" fill="none" stroke="#e8c877" strokeOpacity=".6" />
                  <circle cx={n.x} cy={n.y} r="27" fill="#e8c877" />
                  <text x={n.x} y={n.y + 7} textAnchor="middle" fontSize="20" fontWeight="700" fill="#050b24" style={MONO}>
                    AI
                  </text>
                </>
              ) : (
                <circle cx={r1(n.x)} cy={r1(n.y)} r={n.label ? 8 : 4} fill={n.label ? "#e8c877" : "#9fb4ff"} />
              )}
              {n.label && (
                <text x={n.x + (n.anchor === "end" ? -18 : 18)} y={n.y + 7} textAnchor={n.anchor ?? "start"} fontSize="22" fill="#fcf2e1" style={MONO}>
                  {n.label}
                </text>
              )}
            </g>
          ))}
          <g fill="#fff3c8">
            {PULSES.map((_, j) => {
              const a = pulseAttr(j, s);
              return <circle key={j} data-pulse cx={a.cx} cy={a.cy} r="4.5" />;
            })}
          </g>
        </g>,
      )}

      {/* The painted map of Vraj */}
      {layer(
        on(v.map),
        <g data-k="map" opacity={f3(v.map)}>
          <rect width="1600" height="900" fill="#0b154c" />
          <circle cx="1150" cy="440" r="720" fill={url("mapGlow")} />
          <g fill="#e8c877" opacity=".22">
            {MAP_DECO.butti.map((b, i) => (
              <circle key={i} cx={r1(b.x)} cy={r1(b.y)} r="1.6" />
            ))}
          </g>
          <g fill="none">
            {[
              { w: 128, c: "#c8962e", o: 0.6 },
              { w: 120, c: "#1d3a9c", o: 1 },
              { w: 84, c: "#2a52c4", o: 1 },
            ].map((r) => (
              <path key={r.w} data-river d={RIVER_D} stroke={r.c} strokeOpacity={r.o} strokeWidth={r.w} pathLength={1} strokeDasharray="1" strokeDashoffset={f3(1 - s.river)} />
            ))}
          </g>
          <g data-k="riverDeco" opacity={f3(s.river)}>
            <path d={RIVER_D} fill="none" stroke="#9fb8ff" strokeOpacity=".35" strokeWidth="2" strokeDasharray="14 10" />
            <g fill="none" stroke="#c9d6ff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round">
              {MAP_DECO.waves.map((w, i) => (
                <path key={i} d={`M${r1(w.x - 12)} ${r1(w.y)}q6-7 12 0t12 0`} />
              ))}
            </g>
            {MAP_DECO.lotus.map((l, i) => (
              <SmallLotus key={i} x={l.x} y={l.y} s={0.55} />
            ))}
          </g>
          <g>
            {MAP_DECO.trees.map(([x, y], i) => (
              <g key={i}>
                <rect x={x - 1.5} y={y + 6} width="3" height="12" fill="#e8c877" />
                <circle cx={x} cy={y} r="12" fill="#1f8a5b" stroke="#e8c877" strokeWidth="1.2" />
              </g>
            ))}
          </g>
          <g fill="none" stroke="#e8c877" strokeWidth="2" strokeOpacity=".75">
            {ROUTES.map((r, i) => (
              <path key={i} data-route d={r.d} pathLength={1} strokeDasharray="1" strokeDashoffset={f3(1 - s.routes)} />
            ))}
          </g>
          <g data-k="island" opacity={f3(clamp(s.stations * 2))}>
            <circle cx={ISLAND.x} cy={ISLAND.y} r="62" fill="#fcf2e1" stroke="#c8962e" strokeWidth="3" />
            <SmallLotus x={ISLAND.x} y={ISLAND.y} s={1.1} />
            <text x={ISLAND.x} y={ISLAND.y + 96} textAnchor="middle" fontSize="19" fontWeight="700" fill="#fcf2e1" stroke="#0b154c" strokeWidth="5" paintOrder="stroke" style={MONO}>
              Your ERP
            </text>
          </g>
          {STATIONS.map((st, k2) => {
            const a = stationAttr(k2, s);
            return (
              <g key={st.label} data-station transform={a.transform} opacity={a.opacity}>
                <circle cy="-26" r="40" fill={url("lampGlow")} />
                <rect x="-18" y="-14" width="36" height="14" fill="#e8c877" />
                <path d="M-14-14C-14-34-6-50 0-52C6-50 14-34 14-14Z" fill="#e8c877" />
                <ellipse cx="0" cy="-53" rx="5" ry="2.5" fill="#e8c877" />
                <path d="M0-55V-70" stroke="#e8c877" strokeWidth="2" />
                <path d="M1-70l12 4-12 4Z" fill="#e8743a" />
                <text y="30" textAnchor="middle" fontSize="18" fontWeight="600" fill="#fcf2e1" style={MONO}>
                  {st.label}
                </text>
              </g>
            );
          })}
          <g fill="#fff3c8">
            {ROUTES.map((_, k2) =>
              [0, 1].map((d) => {
                const a = lightAttr(k2, d, s);
                return <circle key={`${k2}-${d}`} data-light cx={a.cx} cy={a.cy} r="5" opacity={a.opacity} />;
              }),
            )}
          </g>
        </g>,
      )}

      {/* Dawn: crown, feather and flute together */}
      {layer(
        on(v.dawn),
        <g data-k="dawn" opacity={f3(v.dawn)}>
          <rect width="1600" height="900" fill={url("dawn")} />
          <circle cx="1110" cy="470" r="480" fill={url("sun")} />
          <g>
            {Array.from({ length: 14 }).map((_, i) => {
              const x = 60 + i * 112;
              return (
                <g key={i} transform={`translate(${x} 872)`}>
                  <ellipse cx="56" cy="16" rx="40" ry="7" fill="#1f8a5b" opacity=".7" />
                  <path d={petalD(40, 16)} transform="rotate(-40)" fill="#f2a6bd" stroke="#c8962e" strokeWidth="1" />
                  <path d={petalD(40, 16)} transform="rotate(40)" fill="#f2a6bd" stroke="#c8962e" strokeWidth="1" />
                  <path d={petalD(48, 16)} fill="#e9809f" stroke="#c8962e" strokeWidth="1" />
                </g>
              );
            })}
          </g>
        </g>,
      )}
      {layer(
        on(v.crown),
        <g data-k="crown" opacity={f3(v.crown)}>
          <g data-k="rays" transform={`rotate(${r1(s.rays * 30)} 1110 500)`} fill="#fff6d8" opacity=".55">
            {Array.from({ length: 18 }).map((_, i) => (
              <path key={i} d="M1110 500L1090-500H1130Z" transform={`rotate(${i * 20} 1110 500)`} />
            ))}
          </g>
          <g data-k="crownBody" transform={`translate(1110 ${r1(610 + (1 - s.crown) * 160)})`}>
            <Crown gold={url("gold")} feather={id("feather")} />
          </g>
        </g>,
      )}
    </svg>
  );
}

/* ---------- live updates for the film ---------- */

export type Refs = ReturnType<typeof collect>;

export function collect(root: Element) {
  const k = (n: string) => root.querySelector<SVGElement>(`[data-k="${n}"]`);
  const all = (sel: string) => Array.from(root.querySelectorAll<SVGElement>(sel));
  return {
    world: k("world"), night: k("night"), moon: k("moon"), riverNight: k("riverNight"), moonRefl: k("moonRefl"),
    ring: k("ring"), ringLine: k("ringLine"), ringDots: k("ringDots"),
    roots: k("roots"), rootLines: all("[data-root]"),
    lotus: k("lotus"), pod: k("pod"),
    petals: all("[data-petal]").map((el) => ({ el, L: Number(el.dataset.l), i: Number(el.dataset.i) })),
    lamps: all("[data-lamp]"), lampRefl: all("[data-refl]"), labels: all("[data-label]"),
    flute: k("flute"), melody: k("melody"), strands: all("[data-strand]"), notes: all("[data-note]"),
    fcam: k("fcam"), fpose: k("fpose"), pupil: k("pupil"),
    aiBg: k("aiBg"), ai: k("ai"), pulses: all("[data-pulse]"),
    map: k("map"), rivers: all("[data-river]"), riverDeco: k("riverDeco"), island: k("island"),
    stations: all("[data-station]"), routes: all("[data-route]"), lights: all("[data-light]"),
    dawn: k("dawn"), crown: k("crown"), rays: k("rays"), crownBody: k("crownBody"),
  };
}

export function paint(r: Refs, s: State) {
  const v = vis(s);
  const set = (el: Element | null | undefined, a: string, val: string | number) => el?.setAttribute(a, String(val));
  const show = (el: SVGElement | null, o: number) => {
    if (!el) return;
    el.setAttribute("opacity", f3(o));
    el.style.display = o > 0.001 ? "" : "none";
  };

  show(r.world, v.world);
  if (v.world > 0) {
    show(r.night, s.night);
    set(r.riverNight, "opacity", f3(s.night * 0.6));
    set(r.moon, "transform", `translate(0 ${r1(moonY(s) - C.y)})`);
    show(r.moonRefl, clamp(s.moon * 1.6) * 0.8);
    r.lamps.forEach((el, i) => {
      const a = lampAttr(i, s);
      set(el, "transform", a.transform);
      set(r.lampRefl[i], "opacity", a.refl);
      const t = r.labels[i];
      set(t, "x", a.lx);
      set(t, "y", a.ly);
      set(t, "text-anchor", a.anchor);
    });
    if (r.ring) r.ring.style.display = s.ring > 0.001 ? "" : "none";
    set(r.ringLine, "stroke-dashoffset", f3(1 - s.ring));
    set(r.ringDots, "opacity", f3(s.ring * 0.8));
    show(r.roots, v.lotus);
    show(r.lotus, v.lotus);
    if (v.lotus > 0) {
      r.rootLines.forEach((el) => set(el, "stroke-dashoffset", f3(1 - s.roots)));
      const lp = lotusPos(s);
      set(r.lotus, "transform", `translate(${r1(lp.x)} ${r1(lp.y)})`);
      r.petals.forEach(({ el, L, i }) => set(el, "transform", petalAttr(L, i, s)));
      set(r.pod, "transform", `scale(${f3(podScale(s))})`);
    }
    show(r.flute, v.flute);
    if (v.flute > 0) set(r.flute, "transform", fluteT(s));
    show(r.melody, v.melody);
    if (v.melody > 0) {
      r.strands.forEach((el) => set(el, "stroke-dashoffset", f3(1 - reveal(s))));
      r.notes.forEach((el, i) => {
        const a = noteAttr(Math.floor(i / 2), i % 2, s);
        set(el, "cx", a.cx);
        set(el, "cy", a.cy);
        set(el, "opacity", a.opacity);
      });
    }
  }

  show(r.fcam, v.feather);
  if (v.feather > 0) {
    set(r.fcam, "transform", camT(s.zoom));
    set(r.fpose, "transform", featherPose(s.feather));
  }
  show(r.pupil, v.pupil);
  if (v.pupil) {
    const k = Math.pow(ZMAX, s.zoom);
    set(r.pupil, "rx", r1(26 * k * (1 + s.pupil * 13)));
    set(r.pupil, "ry", r1(34 * k * (1 + s.pupil * 13)));
  }

  show(r.aiBg, v.aiBg);
  show(r.ai, v.ai);
  if (v.ai > 0) {
    r.pulses.forEach((el, j) => {
      const a = pulseAttr(j, s);
      set(el, "cx", a.cx);
      set(el, "cy", a.cy);
    });
  }

  show(r.map, v.map);
  if (v.map > 0) {
    r.rivers.forEach((el) => set(el, "stroke-dashoffset", f3(1 - s.river)));
    show(r.riverDeco, s.river);
    show(r.island, clamp(s.stations * 2));
    r.stations.forEach((el, k2) => {
      const a = stationAttr(k2, s);
      set(el, "transform", a.transform);
      set(el, "opacity", a.opacity);
    });
    r.routes.forEach((el) => set(el, "stroke-dashoffset", f3(1 - s.routes)));
    r.lights.forEach((el, i) => {
      const a = lightAttr(Math.floor(i / 2), i % 2, s);
      set(el, "cx", a.cx);
      set(el, "cy", a.cy);
      set(el, "opacity", a.opacity);
    });
  }

  show(r.dawn, v.dawn);
  show(r.crown, v.crown);
  if (v.crown > 0) {
    set(r.rays, "transform", `rotate(${r1(s.rays * 30)} 1110 500)`);
    set(r.crownBody, "transform", `translate(1110 ${r1(610 + (1 - s.crown) * 160)})`);
  }
}
