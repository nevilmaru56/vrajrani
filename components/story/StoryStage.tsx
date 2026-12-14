import { useId } from "react";
import type { ReactNode } from "react";

/* The ERP story: every scene lives inside the one before it.

   The entry shows a glowing window. Inside it is the ERP dashboard. Inside the
   dashboard's sales card is the sales pipeline. Inside the order's panel is the
   payment connection, where the first route fails and a second one works.
   Inside the payment gateway is the automation that runs afterwards. Inside its
   last step is the phone app, and inside the app's connections card is the
   whole connected business.

   Each scene is drawn in its own 1600 x 900 space and nested, scaled down, in a
   16:9 window (a "portal") of its parent. The camera zooms into one portal at a
   time. Everything comes from one State object: React draws still pictures
   from it, and the scrolling film moves the numbers and calls paint(). */

export type State = {
  z: number; // camera: 0 = entry, 1 = dashboard, ... 6 = everything connected
  chart: number;
  move: number; // the order card travels through the pipeline, 0 to 3
  open: number; // the order panel opens
  try1: number;
  fail: number;
  try2: number;
  ok: number;
  flow: number;
  notify: number;
  orbit: number;
};

export const START: State = { z: 0, chart: 0, move: 0, open: 0, try1: 0, fail: 0, try2: 0, ok: 0, flow: 0, notify: 0, orbit: 0 };
const DONE: State = { z: 0, chart: 1, move: 3, open: 1, try1: 1, fail: 1, try2: 1, ok: 1, flow: 0.35, notify: 1, orbit: 0.3 };
/* Still pictures for phones: one per chapter, each scene in its finished state. */
export const STILLS: State[] = [1, 2, 3, 4, 5, 6].map((z) => ({ ...DONE, z }));

/* ---------- helpers ---------- */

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

const SANS = { fontFamily: "var(--font-manrope), sans-serif" };
const MONO = { fontFamily: "var(--font-jetbrains), monospace" };
const SERIF = { fontFamily: "var(--font-cormorant), serif" };

const C = {
  navy: "#0b1240",
  deep: "#0f1b4d",
  royal: "#1d2f8f",
  gold: "#c8962e",
  goldL: "#e8c877",
  cream: "#fcf2e1",
  paper: "#f4efe5",
  ink: "#14181d",
  gray: "#5b6168",
  line: "#e3d8c4",
  green: "#1f8a5b",
  red: "#d8362b",
  white: "#ffffff",
};

/* ---------- portals and the camera ---------- */

type Rect = { x: number; y: number; w: number };
// The window in scene j where scene j + 1 lives. All are 16:9.
const P: Rect[] = [
  { x: 880, y: 292.5, w: 560 },
  { x: 955, y: 384, w: 600 },
  { x: 1010, y: 300, w: 520 },
  { x: 1080, y: 380, w: 480 },
  { x: 1080, y: 600, w: 480 },
  { x: 1130, y: 590, w: 340 },
];
const LAST = P.length; // index of the final scene
const ph = (r: Rect) => (r.w * 9) / 16;
const nestT = (j: number) => `translate(${P[j].x} ${P[j].y}) scale(${(P[j].w / 1600).toFixed(6)})`;
const invT = (j: number) => `scale(${(1600 / P[j].w).toFixed(6)}) translate(${-P[j].x} ${-P[j].y})`;

/* Zooms from scene j (t = 0) into its portal until scene j + 1 fills the frame
   (t = 1). The zoom grows evenly and the portal glides to the centre. */
function viewT(j: number, t: number) {
  const r = P[j];
  const k = r.w / 1600;
  const e = ease(t);
  const z = Math.pow(1 / k, e);
  const pcx = r.x + r.w / 2;
  const pcy = r.y + ph(r) / 2;
  const sx = lerp(pcx, 800, e);
  const sy = lerp(pcy, 450, e);
  const fx = pcx - (sx - 800) / z;
  const fy = pcy - (sy - 450) / z;
  return `translate(800 450) scale(${z.toFixed(5)}) translate(${(-fx).toFixed(3)} ${(-fy).toFixed(3)})`;
}
function level(z: number) {
  const L = Math.min(LAST, Math.floor(z + 1e-6));
  return { L, t: clamp(z - L) };
}
export function camT(z: number) {
  const { L, t } = level(z);
  const parts: string[] = [];
  if (L < LAST && t > 0) parts.push(viewT(L, t));
  for (let j = L - 1; j >= 0; j--) parts.push(invT(j));
  return parts.join(" ") || "translate(0 0)";
}
const ownOn = (j: number, z: number) => {
  const { L } = level(z);
  return j >= L && j <= L + 2;
};
const overOp = (j: number, z: number) => {
  const { L, t } = level(z);
  return j < L ? 0 : j === L ? 1 - clamp(t * 2.5) : 1;
};

/* ---------- scene parts ---------- */

type SceneProps = { s: State; id: (n: string) => string; part: "base" | "over" };

function Chip({ x, y, text, fill, color, anchor = "start", k }: { x: number; y: number; text: string; fill: string; color: string; anchor?: "start" | "end"; k?: string }) {
  const w = text.length * 8.6 + 28;
  const x0 = anchor === "end" ? x - w : x;
  return (
    <g data-k={k}>
      <rect data-chipbg x={r1(x0)} y={y - 16} width={r1(w)} height="32" rx="16" fill={fill} />
      <text data-chiptext x={r1(x0 + w / 2)} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={color} style={SANS}>
        {text}
      </text>
    </g>
  );
}

function Topbar({ x0, crumbs, dark = false }: { x0: number; crumbs: string[]; dark?: boolean }) {
  return (
    <g>
      <rect x={x0} width={1600 - x0} height="76" fill={dark ? C.deep : C.white} />
      <path d={`M${x0} 76H1600`} stroke={dark ? "#24306a" : C.line} />
      <text x="1556" y="46" textAnchor="end" fontSize="17" fill={dark ? C.cream : C.ink} style={SANS}>
        {crumbs.map((c, i) => (
          <tspan key={c} fontWeight={i === crumbs.length - 1 ? 700 : 400} fill={i === crumbs.length - 1 ? (dark ? C.goldL : C.royal) : undefined}>
            {i > 0 ? "  ›  " : ""}
            {c}
          </tspan>
        ))}
      </text>
    </g>
  );
}

/* ---------- scene 0: the entry ---------- */

const ENTRY = (() => {
  const rand = rng(77);
  return {
    stars: Array.from({ length: 70 }).map(() => ({ x: rand() * 1600, y: rand() * 560, r: 0.6 + rand() * 1.3, o: 0.3 + rand() * 0.6 })),
  };
})();

function Entry({ id, part }: SceneProps) {
  const r = P[0];
  if (part === "over") {
    return (
      <g>
        <rect x={r.x - 3} y={r.y - 3} width={r.w + 6} height={ph(r) + 6} rx="12" fill="none" stroke={C.goldL} strokeWidth="2" />
        <circle cx={r.x + r.w / 2 - 78} cy={r.y - 30} r="5" fill="#3ddc84" />
        <text x={r.x + r.w / 2 + 8} y={r.y - 24} textAnchor="middle" fontSize="18" fill={C.goldL} style={MONO}>
          Vrajrani ERP
        </text>
        <text x={r.x + r.w / 2} y={r.y + ph(r) + 46} textAnchor="middle" fontSize="16" fill={C.goldL} opacity=".75" style={MONO}>
          Step inside
        </text>
      </g>
    );
  }
  return (
    <g>
      <rect width="1600" height="900" fill={`url(#${id("entryBg")})`} />
      <g stroke={C.goldL} strokeOpacity=".09">
        {Array.from({ length: 21 }).map((_, k) => (
          <path key={k} d={`M1160 610L${1160 + (k - 10) * 170} 900`} />
        ))}
        {[0.08, 0.2, 0.36, 0.56, 0.8].map((f) => (
          <path key={f} d={`M0 ${r1(610 + 290 * f)}H1600`} />
        ))}
      </g>
      <g fill="#fff">
        {ENTRY.stars.map((t, i) => (
          <circle key={i} cx={r1(t.x)} cy={r1(t.y)} r={r1(t.r)} opacity={t.o} />
        ))}
      </g>
      <ellipse cx={r.x + r.w / 2} cy={r.y + ph(r) / 2} rx="460" ry="290" fill={`url(#${id("glow")})`} />
    </g>
  );
}

/* ---------- scene 1: the ERP dashboard ---------- */

const MENU = ["Dashboard", "Sales", "Inventory", "Accounting", "Manufacturing", "HR", "Website", "Settings"];
const KPIS = [
  { label: "Revenue this month", value: "₹ 24.8 L", tag: "+12%", good: true },
  { label: "Orders", value: "312", tag: "+8%", good: true },
  { label: "Stock value", value: "₹ 61.2 L", tag: "-3%", good: false },
  { label: "Unpaid invoices", value: "18", tag: "5 due", good: false },
];
const REVENUE = [42, 48, 45, 53, 58, 55, 63, 66, 61, 72, 78, 86];
const CHART_PTS = REVENUE.map((v, i) => ({ x: 330 + i * 50, y: 800 - v * 3.8 }));
const CHART_D = CHART_PTS.map((p, i) => `${i ? "L" : "M"}${p.x} ${r1(p.y)}`).join("");
const CHART_AREA = `${CHART_D}L880 800L330 800Z`;

function Dash({ s, part }: SceneProps) {
  if (part === "over") return null;
  const r = P[1];
  return (
    <g style={SANS}>
      <rect width="1600" height="900" fill={C.paper} />
      <rect width="250" height="900" fill={C.deep} />
      <text x="36" y="58" fontSize="28" fontWeight="600" fill={C.cream} style={SERIF}>
        Vrajrani
      </text>
      <text x="152" y="58" fontSize="15" fill={C.goldL} style={MONO}>
        ERP
      </text>
      {MENU.map((m, i) => (
        <g key={m}>
          {i === 0 && <rect x="16" y={112 + i * 58} width="218" height="44" rx="10" fill={C.royal} />}
          {i === 0 && <rect x="16" y={112 + i * 58} width="4" height="44" fill={C.goldL} />}
          <rect x="34" y={125 + i * 58} width="18" height="18" rx="5" fill={i === 0 ? C.goldL : C.cream} opacity={i === 0 ? 1 : 0.45} />
          <text x="66" y={140 + i * 58} fontSize="17" fill={C.cream} opacity={i === 0 ? 1 : 0.75}>
            {m}
          </text>
        </g>
      ))}
      <Topbar x0={250} crumbs={["ERP", "Dashboard"]} />
      <rect x="290" y="20" width="380" height="36" rx="18" fill={C.paper} />
      <text x="314" y="44" fontSize="15" fill={C.gray}>
        Search orders, products, people
      </text>
      <text x="290" y="132" fontSize="30" fontWeight="700" fill={C.ink}>
        Good morning
      </text>
      <text x="290" y="160" fontSize="16" fill={C.gray}>
        Live from every department
      </text>
      {KPIS.map((k, i) => {
        const x = 290 + i * 330;
        return (
          <g key={k.label}>
            <rect x={x} y="184" width="300" height="116" rx="16" fill={C.white} stroke={C.line} />
            <text x={x + 24} y="220" fontSize="15" fill={C.gray}>
              {k.label}
            </text>
            <text x={x + 24} y="268" fontSize="32" fontWeight="700" fill={C.ink}>
              {k.value}
            </text>
            <text x={x + 276} y="220" textAnchor="end" fontSize="15" fontWeight="700" fill={k.good ? C.green : C.red}>
              {k.tag}
            </text>
          </g>
        );
      })}
      <rect x="290" y="324" width="617" height="556" rx="18" fill={C.white} stroke={C.line} />
      <text x="314" y="362" fontSize="19" fontWeight="700" fill={C.ink}>
        Revenue, last 12 months
      </text>
      <g stroke={C.line}>
        {[420, 520, 620, 720, 800].map((y) => (
          <path key={y} d={`M330 ${y}H880`} />
        ))}
      </g>
      <path data-k="s1-area" d={CHART_AREA} fill={C.royal} opacity={f3(0.1 * s.chart)} />
      <path data-k="s1-line" d={CHART_D} fill="none" stroke={C.royal} strokeWidth="3.5" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={f3(1 - s.chart)} />
      <g fontSize="12" fill={C.gray} style={MONO}>
        {["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"].map((m, i) => (
          <text key={i} x={330 + i * 50} y="830" textAnchor="middle">
            {m}
          </text>
        ))}
      </g>
      <rect x="931" y="324" width="648" height="421" rx="18" fill={C.white} stroke={C.line} />
      <text x={r.x} y="362" fontSize="19" fontWeight="700" fill={C.ink}>
        Sales pipeline
      </text>
      <text x={r.x + r.w} y="362" textAnchor="end" fontSize="15" fontWeight="700" fill={C.gold}>
        Open
      </text>
      <rect x="931" y="765" width="648" height="115" rx="18" fill={C.white} stroke={C.line} />
      <text x="955" y="800" fontSize="17" fontWeight="700" fill={C.ink}>
        Low stock
      </text>
      <text x="955" y="836" fontSize="15" fill={C.gray}>
        Cotton fabric, 12 rolls left
      </text>
      <rect x="1300" y="826" width="250" height="10" rx="5" fill={C.paper} />
      <rect x="1300" y="826" width="40" height="10" rx="5" fill={C.red} />
      <text x="955" y="864" fontSize="15" fill={C.gray}>
        Packing boxes, 40 left
      </text>
      <rect x="1300" y="854" width="250" height="10" rx="5" fill={C.paper} />
      <rect x="1300" y="854" width="90" height="10" rx="5" fill={C.gold} />
    </g>
  );
}

/* ---------- scene 2: the sales pipeline ---------- */

const COLS = [790, 982, 1174, 1366];
const COL_NAMES = ["Quotation", "Confirmed", "Delivered", "Invoiced"];
const CARDS = [
  [["SO1046", "Mehta Foods", "₹ 72,000"], ["SO1047", "Shree Plastics", "₹ 1,10,000"], ["SO1049", "Kiran Pharma", "₹ 2,45,000"]],
  [["SO1043", "Patel Agro", "₹ 96,500"], ["SO1044", "Nova Tiles", "₹ 3,20,000"]],
  [["SO1040", "Om Steel", "₹ 1,42,000"]],
  [["SO1036", "Sai Exports", "₹ 88,000"], ["SO1037", "Vyas Retail", "₹ 54,000"]],
];
const EVENTS = ["Stock reserved", "Delivery dispatched", "Invoice posted"];

function OrderCard({ id: no, who, amount, hero = false }: { id: string; who: string; amount: string; hero?: boolean }) {
  return (
    <g>
      <rect width="168" height="84" rx="10" fill={C.white} stroke={hero ? C.gold : C.line} strokeWidth={hero ? 2 : 1} />
      {hero && <rect width="5" height="84" rx="2" fill={C.gold} />}
      <text x="16" y="24" fontSize="12" fill={C.gray} style={MONO}>
        {no}
      </text>
      <text x="16" y="48" fontSize="15" fontWeight="700" fill={C.ink}>
        {who}
      </text>
      <text x="16" y="70" fontSize="14" fill={C.ink}>
        {amount}
      </text>
    </g>
  );
}

function heroCardT(s: State) {
  const m = clamp(s.move, 0, 3);
  const i = Math.min(2, Math.floor(m));
  const f = ease(clamp(m - i));
  const x = lerp(COLS[i], COLS[i + 1], f) + 6;
  const y = 146 - Math.sin(f * Math.PI) * 22;
  return `translate(${r1(x)} ${r1(y)})`;
}
const eventOp = (k: number, s: State) => f3(clamp((s.move - k - 0.55) / 0.4));

function Sales({ s, part }: SceneProps) {
  const r = P[2];
  if (part === "over") {
    return (
      <g data-k="s2-tab" opacity={f3(s.open)} style={SANS}>
        <rect x={r.x} y={r.y - 34} width="250" height="30" rx="8" fill={C.royal} />
        <text x={r.x + 14} y={r.y - 14} fontSize="14" fontWeight="700" fill={C.cream}>
          SO1042 · Rao Textiles
        </text>
        <rect x={r.x - 2} y={r.y - 2} width={r.w + 4} height={ph(r) + 4} rx="12" fill="none" stroke={C.gold} strokeWidth="2" />
      </g>
    );
  }
  return (
    <g style={SANS}>
      <rect width="1600" height="900" fill={C.paper} />
      <rect width="90" height="900" fill={C.deep} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="27" y={110 + i * 64} width="36" height="36" rx="10" fill={i === 0 ? C.goldL : C.cream} opacity={i === 0 ? 1 : 0.35} />
      ))}
      <Topbar x0={90} crumbs={["ERP", "Sales", "Pipeline"]} />
      <text x="130" y="132" fontSize="30" fontWeight="700" fill={C.ink}>
        Sales pipeline
      </text>
      {[
        ["Pipeline value", "₹ 38.6 L"],
        ["Won this month", "42 orders"],
        ["Quote to invoice", "6 days"],
      ].map(([a, b], i) => (
        <g key={a}>
          <text x="130" y={196 + i * 70} fontSize="16" fill={C.gray}>
            {a}
          </text>
          <text x="130" y={226 + i * 70} fontSize="24" fontWeight="700" fill={C.ink}>
            {b}
          </text>
        </g>
      ))}
      {[560, 430, 300, 190].map((w, i) => (
        <rect key={w} x="130" y={440 + i * 70} width={w} height="48" rx="10" fill={i % 2 ? C.gold : C.royal} opacity={0.85 - i * 0.12} />
      ))}
      {COLS.map((x, c) => (
        <g key={x}>
          <rect x={x} y="96" width="180" height="690" rx="14" fill="#e9e0ce" opacity=".6" />
          <text x={x + 14} y="124" fontSize="15" fontWeight="700" fill={C.ink}>
            {COL_NAMES[c]}
          </text>
          <text x={x + 166} y="124" textAnchor="end" fontSize="13" fill={C.gray} style={MONO}>
            {CARDS[c].length + (c === 0 ? 1 : 0)}
          </text>
          {CARDS[c].map(([no, who, amount], i) => (
            <g key={no} transform={`translate(${x + 6} ${146 + (i + 1) * 96})`}>
              <OrderCard id={no} who={who} amount={amount} />
            </g>
          ))}
        </g>
      ))}
      <g data-k="s2-hero" transform={heroCardT(s)}>
        <OrderCard id="SO1042" who="Rao Textiles" amount="₹ 1,84,000" hero />
      </g>
      {EVENTS.map((e, k) => {
        const x = [790, 950, 1150][k];
        const w = e.length * 8.4 + 44;
        return (
          <g key={e} data-event opacity={eventOp(k, s)}>
            <rect x={x} y="806" width={r1(w)} height="38" rx="19" fill={C.white} stroke={C.green} />
            <circle cx={x + 19} cy="825" r="8" fill={C.green} />
            <path d={`M${x + 15} 825l3 3 6-6`} stroke="#fff" strokeWidth="2" fill="none" />
            <text x={x + 34} y="830" fontSize="14" fontWeight="600" fill={C.ink}>
              {e}
            </text>
          </g>
        );
      })}
      <rect data-k="s2-dim" x="90" y="76" width="1510" height="824" fill={C.navy} opacity={f3(s.open * 0.25)} />
      <rect data-k="s2-shadow" x={r.x + 6} y={r.y + 10} width={r.w} height={ph(r)} rx="12" fill="#000" opacity={f3(s.open * 0.18)} />
    </g>
  );
}

/* ---------- scene 3: the payment connection ---------- */

const ERP_NODE = { x: 790, y: 450, w: 180, h: 130 };
const R1 = { x: 1080, y: 190, w: 480, h: 130 };
const R3 = { x: 1080, y: 690, w: 480, h: 110 };
const LINK1 = `M970 515C1030 515 1020 255 1080 255`;
const LINK2 = `M970 515H1080`;
const LINK3 = `M970 515C1030 515 1020 745 1080 745`;

function connect(s: State) {
  const failed = s.fail > 0.15;
  const r1Status =
    s.try1 < 0.98 ? "" : failed ? "Not available: this bank has no open API" : "Connecting…";
  const done = s.ok > 0.3;
  const r2Status =
    s.try2 <= 0 ? "Next route to try" : s.try2 < 0.98 ? "" : done ? "Connected · test payment passed" : "Connecting…";
  return {
    l1: f3(1 - s.try1),
    l1Color: failed ? C.red : C.gold,
    l1Op: f3(1 - clamp((s.fail - 0.55) / 0.45) * 0.8),
    r1Status,
    r1Color: failed ? C.red : C.gray,
    r1Stroke: failed ? C.red : C.line,
    spin1: s.try1 >= 0.98 && !failed,
    l2: f3(1 - s.try2),
    l2Color: done ? C.green : C.gold,
    r2Status,
    r2Color: done ? C.green : C.gray,
    spin2: s.try2 >= 0.98 && !done,
    paid: s.ok > 0.6,
    toast: f3(clamp((s.ok - 0.5) * 2)),
  };
}

function Spinner({ x, y, on, k }: { x: number; y: number; on: boolean; k: string }) {
  return (
    <g data-k={k} transform={`translate(${x} ${y})`} style={{ display: on ? undefined : "none" }}>
      <g className="spin">
        <circle r="10" fill="none" stroke={C.line} strokeWidth="3" />
        <path d="M0-10A10 10 0 0 1 10 0" fill="none" stroke={C.gold} strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Connect({ s, part }: SceneProps) {
  const a = connect(s);
  const r = P[3];
  if (part === "over") {
    return (
      <g style={SANS}>
        <rect x={r.x} y={r.y} width={r.w} height={ph(r)} rx="16" fill={C.white} stroke={a.paid ? C.green : C.gold} strokeWidth="2" data-k="s3-r2box" />
        <rect x={r.x + 28} y={r.y + 30} width="56" height="56" rx="14" fill={C.royal} />
        <text x={r.x + 56} y={r.y + 67} textAnchor="middle" fontSize="26" fontWeight="700" fill={C.goldL}>
          ₹
        </text>
        <text x={r.x + 104} y={r.y + 54} fontSize="22" fontWeight="700" fill={C.ink}>
          Payment gateway
        </text>
        <text x={r.x + 104} y={r.y + 80} fontSize="16" fill={C.gray}>
          UPI, cards and net banking
        </text>
        <path d={`M${r.x + 28} ${r.y + 120}H${r.x + r.w - 28}`} stroke={C.line} />
        <text x={r.x + 28} y={r.y + 160} fontSize="15" fill={C.gray}>
          Settles to your bank account
        </text>
        <text x={r.x + 28} y={r.y + 188} fontSize="15" fill={C.gray}>
          Reconciled in the ERP automatically
        </text>
        <text data-k="s3-r2status" x={r.x + 28} y={r.y + 238} fontSize="17" fontWeight="700" fill={a.r2Color}>
          {a.r2Status}
        </text>
        <Spinner k="s3-spin2" x={r.x + r.w - 44} y={r.y + 232} on={a.spin2} />
      </g>
    );
  }
  return (
    <g style={SANS}>
      <rect width="1600" height="900" fill="#f7f2e8" />
      <Topbar x0={0} crumbs={["ERP", "Sales", "SO1042", "Payment"]} />
      <text x="790" y="128" fontSize="26" fontWeight="700" fill={C.ink}>
        Collect payment for INV-2291
      </text>
      <text x="790" y="160" fontSize="16" fill={C.gray}>
        ₹ 1,84,000 · Rao Textiles
      </text>
      <g data-k="s3-chip">
        <Chip x={1560} y={128} anchor="end" text={a.paid ? "Paid" : "Unpaid"} fill={a.paid ? "#d7f0e2" : "#fbe0dd"} color={a.paid ? C.green : C.red} />
      </g>
      <g fill="none" strokeWidth="3" strokeLinecap="round">
        <path d={LINK3} stroke={C.line} strokeDasharray="6 8" />
        <path data-k="s3-l1" d={LINK1} stroke={a.l1Color} opacity={a.l1Op} pathLength={1} strokeDasharray="1" strokeDashoffset={a.l1} />
        <path data-k="s3-l2" d={LINK2} stroke={a.l2Color} pathLength={1} strokeDasharray="1" strokeDashoffset={a.l2} />
      </g>
      <rect x={ERP_NODE.x} y={ERP_NODE.y} width={ERP_NODE.w} height={ERP_NODE.h} rx="18" fill={C.deep} />
      <text x={ERP_NODE.x + 90} y={ERP_NODE.y + 58} textAnchor="middle" fontSize="22" fontWeight="700" fill={C.cream}>
        Your ERP
      </text>
      <text x={ERP_NODE.x + 90} y={ERP_NODE.y + 88} textAnchor="middle" fontSize="15" fill={C.goldL} style={MONO}>
        Odoo
      </text>
      <rect data-k="s3-r1box" x={R1.x} y={R1.y} width={R1.w} height={R1.h} rx="16" fill={C.white} stroke={a.r1Stroke} strokeWidth="2" />
      <text x={R1.x + 28} y={R1.y + 44} fontSize="20" fontWeight="700" fill={C.ink}>
        Direct bank API
      </text>
      <text x={R1.x + 28} y={R1.y + 70} fontSize="15" fill={C.gray}>
        Connect straight to the bank
      </text>
      <text data-k="s3-r1status" x={R1.x + 28} y={R1.y + 106} fontSize="15" fontWeight="700" fill={a.r1Color}>
        {a.r1Status}
      </text>
      <Spinner k="s3-spin1" x={R1.x + R1.w - 44} y={R1.y + 44} on={a.spin1} />
      <rect x={R3.x} y={R3.y} width={R3.w} height={R3.h} rx="16" fill={C.white} stroke={C.line} opacity=".7" />
      <text x={R3.x + 28} y={R3.y + 46} fontSize="19" fontWeight="700" fill={C.ink} opacity=".6">
        Bank statement import
      </text>
      <text x={R3.x + 28} y={R3.y + 76} fontSize="15" fill={C.gray} opacity=".7">
        Backup route, if both others fail
      </text>
      <g data-k="s3-toast" opacity={a.toast}>
        <rect x="790" y="640" width="270" height="76" rx="14" fill={C.white} stroke={C.green} strokeWidth="2" />
        <circle cx="822" cy="678" r="14" fill={C.green} />
        <path d="M815 678l5 5 9-9" stroke="#fff" strokeWidth="2.5" fill="none" />
        <text x="848" y="672" fontSize="16" fontWeight="700" fill={C.ink}>
          Payment received
        </text>
        <text x="848" y="696" fontSize="14" fill={C.gray}>
          ₹ 1,84,000 from Rao Textiles
        </text>
      </g>
    </g>
  );
}

/* ---------- scene 4: the automation that runs after ---------- */

type Node = { x: number; y: number; w: number; t: string; kind?: "trigger" | "ai" | "alt" };
const NODES: Node[] = [
  { x: 800, y: 130, w: 300, t: "When a payment arrives", kind: "trigger" },
  { x: 1240, y: 130, w: 320, t: "AI matches it to the invoice", kind: "ai" },
  { x: 1240, y: 290, w: 320, t: "Mark INV-2291 as paid" },
  { x: 800, y: 290, w: 300, t: "Alert the accountant", kind: "alt" },
  { x: 1240, y: 450, w: 320, t: "Send a WhatsApp receipt" },
];
const NH = 86;
const FLOW_LINKS: [number, number, number, number][] = [
  [1100, 173, 1240, 173],
  [1400, 216, 1400, 290],
  [1240, 200, 1100, 320],
  [1400, 376, 1400, 450],
  [1400, 536, 1400, 600],
];
const PULSE_LINKS = [0, 1, 3, 4];
function pulseAt(k: number, s: State) {
  const [x1, y1, x2, y2] = FLOW_LINKS[PULSE_LINKS[k % 4]];
  const t = (s.flow * 3 + k * 0.29) % 1;
  return { cx: r1(lerp(x1, x2, t)), cy: r1(lerp(y1, y2, t)) };
}

function Flow({ s, id, part }: SceneProps) {
  const r = P[4];
  if (part === "over") {
    return (
      <g>
        <rect x={r.x - 2} y={r.y - 2} width={r.w + 4} height={ph(r) + 4} rx="14" fill="none" stroke={C.goldL} strokeWidth="2" />
        <text x={r.x} y={r.y - 14} fontSize="15" fill={C.goldL} style={MONO}>
          Updates the dashboard and the app
        </text>
      </g>
    );
  }
  return (
    <g style={SANS}>
      <rect width="1600" height="900" fill={C.navy} />
      <rect width="1600" height="900" fill={`url(#${id("dots")})`} />
      <Topbar x0={0} crumbs={["ERP", "SO1042", "Payment", "Automation"]} dark />
      <g fill="none" stroke={C.goldL} strokeWidth="2.5">
        {FLOW_LINKS.map(([x1, y1, x2, y2], i) => (
          <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} strokeDasharray={i === 2 ? "6 8" : undefined} opacity={i === 2 ? 0.45 : 0.8} />
        ))}
      </g>
      {NODES.map((n) => {
        const ai = n.kind === "ai";
        const alt = n.kind === "alt";
        return (
          <g key={n.t} opacity={alt ? 0.55 : 1}>
            {ai && <rect x={n.x - 8} y={n.y - 8} width={n.w + 16} height={NH + 16} rx="22" fill={C.goldL} opacity=".18" />}
            <rect x={n.x} y={n.y} width={n.w} height={NH} rx="16" fill={ai ? C.royal : C.cream} stroke={alt ? C.goldL : "none"} strokeDasharray={alt ? "6 6" : undefined} />
            {n.kind === "trigger" && <rect x={n.x} y={n.y} width="6" height={NH} rx="3" fill={C.gold} />}
            <text x={n.x + 24} y={n.y + 36} fontSize="13" fill={ai ? C.goldL : C.gray} style={MONO}>
              {n.kind === "trigger" ? "Trigger" : ai ? "AI step" : alt ? "Only if it does not match" : "Action"}
            </text>
            <text x={n.x + 24} y={n.y + 62} fontSize="18" fontWeight="700" fill={ai ? C.cream : C.ink}>
              {n.t}
            </text>
          </g>
        );
      })}
      <g fill="#fff3c8">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const p = pulseAt(k, s);
          return <circle key={k} data-pulse4 cx={p.cx} cy={p.cy} r="5" />;
        })}
      </g>
    </g>
  );
}

/* ---------- scene 5: the phone ---------- */

const PHONE = { x: 1110, y: 40, w: 380, h: 820 };
const SCREEN = { x: 1124, y: 54, w: 352, h: 792 };
const STEPS = ["Quotation", "Confirmed", "Delivered", "Paid"];
const bannerT = (s: State) => `translate(0 ${r1(lerp(-120, 0, easeOut(s.notify)))})`;

function Phone({ s, id, part }: SceneProps) {
  const r = P[5];
  if (part === "over") {
    return <rect x={r.x - 1} y={r.y - 1} width={r.w + 2} height={ph(r) + 2} rx="16" fill="none" stroke={C.gold} strokeWidth="2" />;
  }
  return (
    <g style={SANS}>
      <rect width="1600" height="900" fill={`url(#${id("warm")})`} />
      <circle cx="1300" cy="450" r="380" fill={C.goldL} opacity=".18" />
      <rect x="790" y="250" width="290" height="390" rx="16" fill={C.white} stroke={C.line} />
      <rect x="790" y="250" width="290" height="36" rx="16" fill={C.deep} />
      {[812, 830, 848].map((x) => (
        <circle key={x} cx={x} cy="268" r="5" fill={C.cream} opacity=".6" />
      ))}
      <text x="812" y="326" fontSize="15" fontWeight="700" fill={C.ink}>
        Web app
      </text>
      <text x="812" y="350" fontSize="13" fill={C.gray}>
        Same live numbers
      </text>
      <path d="M812 560L850 520L890 535L930 480L970 495L1010 440L1050 450" fill="none" stroke={C.royal} strokeWidth="3" />
      <rect x="812" y="580" width="110" height="34" rx="10" fill={C.paper} />
      <rect x="932" y="580" width="126" height="34" rx="10" fill={C.paper} />
      <rect x={PHONE.x} y={PHONE.y} width={PHONE.w} height={PHONE.h} rx="56" fill={C.ink} />
      <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} rx="44" fill="#fcf8f0" />
      <rect x="1260" y="66" width="80" height="22" rx="11" fill={C.ink} />
      <text x="1160" y="84" fontSize="14" fontWeight="700" fill={C.ink}>
        9:41
      </text>
      <text x="1150" y="136" fontSize="24" fontWeight="700" fill={C.ink} style={SERIF}>
        Vrajrani
      </text>
      <text x="1150" y="160" fontSize="14" fill={C.gray}>
        Rao Textiles · today
      </text>
      <g clipPath={`url(#${id("screenClip")})`}>
        <g data-k="s5-banner" transform={bannerT(s)} opacity={f3(clamp(s.notify * 3))}>
          <rect x="1140" y="186" width="320" height="76" rx="16" fill={C.white} stroke={C.green} strokeWidth="2" />
          <circle cx="1172" cy="224" r="14" fill={C.green} />
          <path d="M1165 224l5 5 9-9" stroke="#fff" strokeWidth="2.5" fill="none" />
          <text x="1196" y="218" fontSize="15" fontWeight="700" fill={C.ink}>
            Payment received
          </text>
          <text x="1196" y="242" fontSize="13" fill={C.gray}>
            ₹ 1,84,000 · INV-2291 paid
          </text>
        </g>
      </g>
      <rect x="1140" y="280" width="320" height="276" rx="18" fill={C.white} stroke={C.line} />
      <text x="1164" y="314" fontSize="15" fontWeight="700" fill={C.ink}>
        Order SO1042
      </text>
      {STEPS.map((st, i) => {
        const y = 350 + i * 52;
        const last = i === STEPS.length - 1;
        return (
          <g key={st}>
            {i < STEPS.length - 1 && <path d={`M1176 ${y + 12}V${y + 40}`} stroke={C.line} strokeWidth="2" />}
            <circle cx="1176" cy={y} r="12" fill={last ? C.paper : C.green} stroke={last ? C.line : "none"} />
            {last ? (
              <g data-k="s5-paid" opacity={f3(clamp((s.notify - 0.4) / 0.4))}>
                <circle cx="1176" cy={y} r="12" fill={C.green} />
                <path d={`M1170 ${y}l4 4 7-7`} stroke="#fff" strokeWidth="2.2" fill="none" />
              </g>
            ) : (
              <path d={`M1170 ${y}l4 4 7-7`} stroke="#fff" strokeWidth="2.2" fill="none" />
            )}
            <text x="1200" y={y + 5} fontSize="15" fill={C.ink}>
              {st}
            </text>
          </g>
        );
      })}
      <text x={r.x} y={r.y - 12} fontSize="14" fontWeight="700" fill={C.ink}>
        Connections
      </text>
    </g>
  );
}

/* ---------- scene 6: everything connected ---------- */

const CORE = { x: 1180, y: 450 };
const SPOKES = ["Website", "Android app", "Payment gateway", "Bank import", "WhatsApp", "AI assistant", "Courier", "Reports"].map((label, i) => {
  const a = ((-90 + i * 45) * Math.PI) / 180;
  return { label, x: CORE.x + Math.cos(a) * 320, y: CORE.y + Math.sin(a) * 290 };
});
function worldPulse(k: number, s: State) {
  const sp = SPOKES[k % SPOKES.length];
  const t = (s.orbit * 4 + k * 0.23) % 1;
  const out = k % 2 === 0;
  const u = out ? t : 1 - t;
  return { cx: r1(lerp(CORE.x, sp.x, u)), cy: r1(lerp(CORE.y, sp.y, u)) };
}

function World({ s, id, part }: SceneProps) {
  if (part === "over") return null;
  return (
    <g style={SANS}>
      <rect width="1600" height="900" fill={`url(#${id("worldBg")})`} />
      <g data-k="s6-ring" transform={`rotate(${r1(s.orbit * 40)} ${CORE.x} ${CORE.y})`}>
        <ellipse cx={CORE.x} cy={CORE.y} rx="420" ry="385" fill="none" stroke={C.goldL} strokeOpacity=".25" strokeDasharray="2 14" strokeWidth="3" strokeLinecap="round" />
      </g>
      <ellipse cx={CORE.x} cy={CORE.y} rx="320" ry="290" fill="none" stroke={C.goldL} strokeOpacity=".18" />
      <g stroke={C.goldL} strokeOpacity=".55" strokeWidth="2">
        {SPOKES.map((sp) => (
          <path key={sp.label} d={`M${CORE.x} ${CORE.y}L${r1(sp.x)} ${r1(sp.y)}`} />
        ))}
      </g>
      <g fill="#fff3c8">
        {Array.from({ length: 12 }).map((_, k) => {
          const p = worldPulse(k, s);
          return <circle key={k} data-pulse6 cx={p.cx} cy={p.cy} r="4.5" />;
        })}
      </g>
      <circle cx={CORE.x} cy={CORE.y} r="118" fill={C.goldL} opacity=".18" />
      <circle cx={CORE.x} cy={CORE.y} r="96" fill={C.cream} stroke={C.gold} strokeWidth="3" />
      <text x={CORE.x} y={CORE.y - 6} textAnchor="middle" fontSize="26" fontWeight="700" fill={C.ink}>
        Your ERP
      </text>
      <text x={CORE.x} y={CORE.y + 24} textAnchor="middle" fontSize="16" fill={C.gold} style={MONO}>
        Odoo
      </text>
      {SPOKES.map((sp) => (
        <g key={sp.label}>
          <circle cx={r1(sp.x)} cy={r1(sp.y)} r="38" fill={C.deep} stroke={C.goldL} strokeWidth="2" />
          <circle cx={r1(sp.x)} cy={r1(sp.y)} r="9" fill={C.goldL} />
          <text x={r1(sp.x)} y={r1(sp.y + 64)} textAnchor="middle" fontSize="17" fontWeight="700" fill={C.cream} stroke={C.navy} strokeWidth="5" paintOrder="stroke">
            {sp.label}
          </text>
        </g>
      ))}
    </g>
  );
}

const SCENES = [Entry, Dash, Sales, Connect, Flow, Phone, World];

/* ---------- the nested stage ---------- */

function Level({ j, s, film, id }: { j: number; s: State; film: boolean; id: (n: string) => string }): ReactNode {
  const { L } = level(s.z);
  if (!film && j > L + 2) return null;
  const Scene = SCENES[j];
  const on = ownOn(j, s.z);
  const op = overOp(j, s.z);
  const draw = film || on;
  const portal = j < LAST;
  return (
    <g>
      {draw && (
        <g data-own={j} style={on ? undefined : { display: "none" }}>
          <Scene s={s} id={id} part="base" />
        </g>
      )}
      {portal && (
        <g data-portal={j} clipPath={`url(#${id(`clip${j}`)})`} opacity={j === 2 ? f3(s.open) : undefined}>
          <g transform={nestT(j)}>
            <Level j={j + 1} s={s} film={film} id={id} />
          </g>
        </g>
      )}
      {draw && (
        <g data-over={j} opacity={f3(op)} style={on && op > 0.001 ? undefined : { display: "none" }}>
          <Scene s={s} id={id} part="over" />
        </g>
      )}
    </g>
  );
}

export function StoryStage({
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
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMaxYMid slice" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id("entryBg")} cx=".72" cy=".5" r=".75">
          <stop offset="0" stopColor="#1b2a78" />
          <stop offset="1" stopColor="#070c2a" />
        </radialGradient>
        <radialGradient id={id("glow")}>
          <stop offset="0" stopColor="#e8c877" stopOpacity=".35" />
          <stop offset="1" stopColor="#e8c877" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("worldBg")} cx=".74" cy=".5" r=".8">
          <stop offset="0" stopColor="#1d2f8f" />
          <stop offset=".6" stopColor="#0b1240" />
          <stop offset="1" stopColor="#050a26" />
        </radialGradient>
        <linearGradient id={id("warm")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8f0e2" />
          <stop offset="1" stopColor="#efe1c6" />
        </linearGradient>
        <pattern id={id("dots")} width="32" height="32" patternUnits="userSpaceOnUse">
          <circle cx="16" cy="16" r="1.4" fill="#e8c877" opacity=".16" />
        </pattern>
        <clipPath id={id("screenClip")}>
          <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} rx="44" />
        </clipPath>
        {P.map((r, j) => (
          <clipPath key={j} id={id(`clip${j}`)}>
            <rect x={r.x} y={r.y} width={r.w} height={ph(r)} rx={j === 0 ? 10 : 12} />
          </clipPath>
        ))}
      </defs>
      <g data-k="cam" transform={camT(s.z)}>
        <Level j={0} s={s} film={film} id={id} />
      </g>
    </svg>
  );
}

/* ---------- live updates for the film ---------- */

export type Refs = ReturnType<typeof collect>;

export function collect(root: Element) {
  const k = (n: string) => root.querySelector<SVGElement>(`[data-k="${n}"]`);
  const all = (sel: string) => Array.from(root.querySelectorAll<SVGElement>(sel));
  return {
    cam: k("cam"),
    own: all("[data-own]"),
    over: all("[data-over]"),
    portal2: root.querySelector<SVGElement>('[data-portal="2"]'),
    s1Line: k("s1-line"),
    s1Area: k("s1-area"),
    s2Hero: k("s2-hero"),
    s2Events: all("[data-event]"),
    s2Dim: k("s2-dim"),
    s2Shadow: k("s2-shadow"),
    s2Tab: k("s2-tab"),
    s3: {
      l1: k("s3-l1"),
      l2: k("s3-l2"),
      r1box: k("s3-r1box"),
      r1status: k("s3-r1status"),
      spin1: k("s3-spin1"),
      r2box: k("s3-r2box"),
      r2status: k("s3-r2status"),
      spin2: k("s3-spin2"),
      chip: k("s3-chip"),
      toast: k("s3-toast"),
    },
    pulses4: all("[data-pulse4]"),
    s5Banner: k("s5-banner"),
    s5Paid: k("s5-paid"),
    s6Ring: k("s6-ring"),
    pulses6: all("[data-pulse6]"),
  };
}

export function paint(r: Refs, s: State) {
  const set = (el: Element | null | undefined, a: string, v: string | number) => el?.setAttribute(a, String(v));
  const text = (el: Element | null | undefined, v: string) => {
    if (el && el.textContent !== v) el.textContent = v;
  };
  const display = (el: SVGElement | null | undefined, on: boolean) => {
    if (el) el.style.display = on ? "" : "none";
  };

  set(r.cam, "transform", camT(s.z));
  r.own.forEach((el) => display(el, ownOn(Number(el.dataset.own), s.z)));
  r.over.forEach((el) => {
    const j = Number(el.dataset.over);
    const op = overOp(j, s.z);
    set(el, "opacity", f3(op));
    display(el, ownOn(j, s.z) && op > 0.001);
  });
  const on = (j: number) => ownOn(j, s.z);

  if (on(1)) {
    set(r.s1Line, "stroke-dashoffset", f3(1 - s.chart));
    set(r.s1Area, "opacity", f3(0.1 * s.chart));
  }
  if (on(2)) {
    set(r.s2Hero, "transform", heroCardT(s));
    r.s2Events.forEach((el, k) => set(el, "opacity", eventOp(k, s)));
    set(r.s2Dim, "opacity", f3(s.open * 0.25));
    set(r.s2Shadow, "opacity", f3(s.open * 0.18));
    set(r.s2Tab, "opacity", f3(s.open));
  }
  set(r.portal2, "opacity", f3(s.open));
  if (on(3)) {
    const a = connect(s);
    const q = r.s3;
    set(q.l1, "stroke-dashoffset", a.l1);
    set(q.l1, "stroke", a.l1Color);
    set(q.l1, "opacity", a.l1Op);
    set(q.r1box, "stroke", a.r1Stroke);
    text(q.r1status, a.r1Status);
    set(q.r1status, "fill", a.r1Color);
    display(q.spin1, a.spin1);
    set(q.l2, "stroke-dashoffset", a.l2);
    set(q.l2, "stroke", a.l2Color);
    set(q.r2box, "stroke", a.paid ? C.green : C.gold);
    text(q.r2status, a.r2Status);
    set(q.r2status, "fill", a.r2Color);
    display(q.spin2, a.spin2);
    set(q.toast, "opacity", a.toast);
    if (q.chip) {
      const label = a.paid ? "Paid" : "Unpaid";
      const t = q.chip.querySelector("[data-chiptext]");
      if (t && t.textContent !== label) {
        t.textContent = label;
        const w = label.length * 8.6 + 28;
        const bg = q.chip.querySelector("[data-chipbg]");
        set(bg, "x", r1(1560 - w));
        set(bg, "width", r1(w));
        set(bg, "fill", a.paid ? "#d7f0e2" : "#fbe0dd");
        set(t, "x", r1(1560 - w / 2));
        set(t, "fill", a.paid ? C.green : C.red);
      }
    }
  }
  if (on(4)) {
    r.pulses4.forEach((el, k) => {
      const p = pulseAt(k, s);
      set(el, "cx", p.cx);
      set(el, "cy", p.cy);
    });
  }
  if (on(5)) {
    set(r.s5Banner, "transform", bannerT(s));
    set(r.s5Banner, "opacity", f3(clamp(s.notify * 3)));
    set(r.s5Paid, "opacity", f3(clamp((s.notify - 0.4) / 0.4)));
  }
  if (on(6)) {
    set(r.s6Ring, "transform", `rotate(${r1(s.orbit * 40)} ${CORE.x} ${CORE.y})`);
    r.pulses6.forEach((el, k) => {
      const p = worldPulse(k, s);
      set(el, "cx", p.cx);
      set(el, "cy", p.cy);
    });
  }
}
