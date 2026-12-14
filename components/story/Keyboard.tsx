/* A full-size laptop keyboard with a number pad, drawn once as an SVG for the
   laptop in the home page story. Generic layout, no brand marks. */

const U = 10; // one key unit
const GAP = 1.6;
const FROW = 0.62; // the function row is shorter

type Row = { h: number; keys: { w: number; t?: string }[] };

const k = (labels: string) => labels.split(" ").map((t) => ({ w: 1, t }));
const blank = (n: number) => Array.from({ length: n }, () => ({ w: 1 }));

const MAIN: Row[] = [
  { h: FROW, keys: [{ w: 1, t: "esc" }, ...blank(12), { w: 1, t: "del" }, { w: 1 }] },
  { h: 1, keys: [...k("` 1 2 3 4 5 6 7 8 9 0 - ="), { w: 2, t: "⌫" }] },
  { h: 1, keys: [{ w: 1.5, t: "tab" }, ...k("Q W E R T Y U I O P [ ]"), { w: 1.5, t: "\\" }] },
  { h: 1, keys: [{ w: 1.75, t: "caps" }, ...k("A S D F G H J K L ; '"), { w: 2.25, t: "enter" }] },
  { h: 1, keys: [{ w: 2.25, t: "shift" }, ...k("Z X C V B N M , . /"), { w: 1.75, t: "shift" }, { w: 1, t: "▲" }] },
  {
    h: 1,
    keys: [
      { w: 1.25, t: "ctrl" },
      { w: 1, t: "fn" },
      { w: 1 },
      { w: 1.25, t: "alt" },
      { w: 5.5 },
      { w: 1, t: "alt" },
      { w: 1, t: "ctrl" },
      { w: 1, t: "◀" },
      { w: 1, t: "▼" },
      { w: 1, t: "▶" },
    ],
  },
];

const NUM_X = 15.4; // the number pad starts after a small gap
const rowY = (i: number) => (i === 0 ? 0 : FROW + (i - 1));

// Number pad keys: column, row, width, height in units, label.
const PAD: [number, number, number, number, string][] = [
  [0, 0, 1, FROW, "home"], [1, 0, 1, FROW, "end"], [2, 0, 1, FROW, "pg"],
  [0, 1, 1, 1, "num"], [1, 1, 1, 1, "/"], [2, 1, 1, 1, "*"], [3, 1, 1, 1, "-"],
  [0, 2, 1, 1, "7"], [1, 2, 1, 1, "8"], [2, 2, 1, 1, "9"], [3, 2, 1, 2, "+"],
  [0, 3, 1, 1, "4"], [1, 3, 1, 1, "5"], [2, 3, 1, 1, "6"],
  [0, 4, 1, 1, "1"], [1, 4, 1, 1, "2"], [2, 4, 1, 1, "3"], [3, 4, 1, 2, "↵"],
  [0, 5, 2, 1, "0"], [2, 5, 1, 1, "."],
];

// Every key of the main block with its position, worked out once.
const MAIN_KEYS = (() => {
  const out: { x: number; y: number; w: number; h: number; t?: string }[] = [];
  let y = 0;
  for (const row of MAIN) {
    let x = 0;
    for (const key of row.keys) {
      out.push({ x, y, w: key.w * U, h: row.h * U, t: key.t });
      x += key.w * U;
    }
    y += row.h * U;
  }
  return out;
})();

export const KB_W = (NUM_X + 4) * U;
export const KB_H = (FROW + 5) * U;

function Key({ x, y, w, h, t }: { x: number; y: number; w: number; h: number; t?: string }) {
  const small = !!t && t.length > 1 && !/[▲▼◀▶⌫↵]/.test(t);
  return (
    <g>
      <rect x={x + GAP / 2} y={y + GAP / 2} width={w - GAP} height={h - GAP} rx={1.3} fill="url(#kb-cap)" stroke="#0a0b0d" strokeWidth={0.35} />
      {t && (
        <text
          x={small ? x + GAP / 2 + 1.4 : x + w / 2}
          y={small ? y + h - GAP / 2 - 1.5 : y + h / 2 + 1.4}
          textAnchor={small ? "start" : "middle"}
          fontSize={small ? 2.1 : 3.4}
          fill="#d7dbe2"
          fillOpacity={0.78}
        >
          {t}
        </text>
      )}
    </g>
  );
}

export default function Keyboard({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${KB_W} ${KB_H}`} aria-hidden="true">
      <defs>
        <linearGradient id="kb-cap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#30343b" />
          <stop offset="1" stopColor="#1a1c20" />
        </linearGradient>
      </defs>
      <g style={{ fontFamily: "var(--font-manrope), system-ui, sans-serif", fontWeight: 600 }}>
        {MAIN_KEYS.map((key, i) => (
          <Key key={i} {...key} />
        ))}
        {PAD.map(([c, r, w, h, t]) => (
          <Key key={`p${c}${r}`} x={(NUM_X + c) * U} y={rowY(r) * U} w={w * U} h={(r === 0 ? FROW : h) * U} t={t} />
        ))}
        {/* The power button, top right. */}
        <g>
          <rect x={(NUM_X + 3) * U + GAP / 2} y={GAP / 2} width={U - GAP} height={FROW * U - GAP} rx={1.3} fill="url(#kb-cap)" stroke="#0a0b0d" strokeWidth={0.35} />
          <circle cx={(NUM_X + 3.5) * U} cy={(FROW * U) / 2 + 0.2} r={1.5} fill="none" stroke="#d7dbe2" strokeOpacity={0.8} strokeWidth={0.45} />
          <path d={`M${(NUM_X + 3.5) * U} ${(FROW * U) / 2 - 1.8}V${(FROW * U) / 2}`} stroke="#d7dbe2" strokeOpacity={0.8} strokeWidth={0.45} strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
