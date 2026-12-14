/* The dark layer revealed by the lens: a faint grid and a network of nodes.
   The labelled hubs are the Odoo apps we set up. Built once on the server. */

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type P = [number, number];

const W = 1440;
const H = 800;

const hubs: { label: string; at: P }[] = [
  { label: "crm", at: [120, 150] },
  { label: "sales", at: [330, 90] },
  { label: "inventory", at: [190, 440] },
  { label: "accounting", at: [420, 640] },
  { label: "manufacturing", at: [720, 130] },
  { label: "website", at: [900, 700] },
  { label: "hr", at: [1130, 120] },
  { label: "api", at: [1300, 470] },
  { label: "ai", at: [1180, 690] },
];

function build() {
  const rand = rng(21);
  const nodes: P[] = [];
  for (let i = 0; i < 52; i++) {
    nodes.push([60 + rand() * (W - 120), 40 + rand() * (H - 80)]);
  }
  const all: P[] = [...hubs.map((h) => h.at), ...nodes];
  const edges = new Set<string>();
  const segs: { a: P; b: P; hub: boolean }[] = [];
  all.forEach((p, i) => {
    const isHub = i < hubs.length;
    all
      .map((q, j) => ({ j, d: i === j ? Infinity : Math.hypot(p[0] - q[0], p[1] - q[1]) }))
      .sort((x, y) => x.d - y.d)
      .slice(0, isHub ? 3 : 2)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (edges.has(key)) return;
        edges.add(key);
        segs.push({ a: p, b: all[j], hub: isHub || j < hubs.length });
      });
  });
  return { nodes, segs };
}

const { nodes, segs } = build();

export default function SignalField({ labels = true }: { labels?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <pattern id="signal-grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" fill="none" stroke="#fcf2e1" strokeOpacity="0.06" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#signal-grid)" />

      {segs.map((s, i) => (
        <line
          key={i}
          x1={s.a[0]}
          y1={s.a[1]}
          x2={s.b[0]}
          y2={s.b[1]}
          stroke={s.hub ? "#e8c877" : "#2f9a72"}
          strokeOpacity={s.hub ? 0.55 : 0.45}
          strokeWidth={s.hub ? 1.2 : 1}
        />
      ))}

      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.6} fill="#2f9a72" />
      ))}

      {hubs.map((h) => (
        <g key={h.label}>
          <circle cx={h.at[0]} cy={h.at[1]} r={13} fill="none" stroke="#e8c877" strokeOpacity={0.5} />
          <circle cx={h.at[0]} cy={h.at[1]} r={5} fill="#e8c877" />
          {labels && <text
            x={h.at[0] + 20}
            y={h.at[1] + 4}
            fill="#f6e7bf"
            fontSize={13}
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {h.label}
          </text>}
        </g>
      ))}
    </svg>
  );
}
