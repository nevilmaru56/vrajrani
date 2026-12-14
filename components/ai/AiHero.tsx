import ButtonLink from "@/components/ButtonLink";
import AreaEmblem from "@/components/ai/AreaEmblem";
import { Stars, World } from "@/components/ai/Night";
import { aiCatalog as aiAreas, aiServiceCount } from "@/lib/ai-catalog";
import { inquiryHref } from "@/lib/inquiry-bus";

/* Positions of the five areas around the AI core, in a 600 by 480 box. */
const CORE = { x: 300, y: 236 };
const AT = [
  { x: 300, y: 82 },
  { x: 530, y: 190 },
  { x: 448, y: 392 },
  { x: 152, y: 392 },
  { x: 70, y: 190 },
];
const TINTS = ["#e8c877", "#5fd0c6", "#9fb0ff", "#f0a35e", "#c9a7ff"];

/* The symbol at the centre: a small neural network, three layers of nodes
   joined by links, in the gold of the logo. Generic on purpose, so it is not
   mistaken for any AI company's mark. Coordinates are around the core. */
const LAYERS = [
  [-18, 0, 18].map((y) => ({ x: -25, y })),
  [-27, -9, 9, 27].map((y) => ({ x: 0, y })),
  [-9, 9].map((y) => ({ x: 25, y })),
];
const LINKS = LAYERS.slice(0, -1).flatMap((layer, l) =>
  layer.flatMap((a) => LAYERS[l + 1].map((b) => [a, b] as const)),
);
const NODES = LAYERS.flat();

/* The AI platforms we build on. Names only: the trademarks belong to their owners. */
const PLATFORMS = [
  { name: "Claude", by: "Anthropic" },
  { name: "ChatGPT", by: "OpenAI" },
  { name: "Gemini", by: "Google" },
];

/* The opening of the AI page: AI at the centre, five areas in orbit around
   it, and the same golden world as the rest of the site. Each area is a link
   to its part of the page. */
export default function AiHero() {
  return (
    <section className="ai-hero relative isolate overflow-hidden text-cream" aria-labelledby="ai-title">
      <Stars />
      <World />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-36 pt-20 lg:grid-cols-[1fr_1.05fr] lg:pb-[17rem] lg:pt-24">
        <div className="rise">
          <h1 id="ai-title" className="text-balance font-display text-[2.7rem] font-semibold leading-[1.04] tracking-tight sm:text-6xl">
            AI that works where your business works.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-cream/80">
            {aiServiceCount} AI services in five areas: inside your ERP, in your daily work, with your customers,
            across your data, and in your plans. Start with the big picture, then open any service for the details.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <ButtonLink href="#areas">Explore the five areas</ButtonLink>
            <ButtonLink href={inquiryHref({ service: "ai-solution" })} variant="light">
              Talk to us about AI
            </ButtonLink>
          </div>
          <div className="ai-platforms">
            <h2 className="ai-platforms-title">We connect your business to</h2>
            <ul className="ai-platform-list">
              {PLATFORMS.map((p) => (
                <li key={p.name} className="ai-platform">
                  <span className="ai-platform-name">{p.name}</span>
                  <span className="ai-platform-by">by {p.by}</span>
                </li>
              ))}
            </ul>
            <p className="ai-platforms-note">
              We also build connectors that let your AI work with your own tools, such as Odoo, email, files and
              databases. <a href="#svc-ai-tool-connectors">See how it works</a>
            </p>
          </div>
        </div>

        <div className="ai-orbit rise" style={{ animationDelay: "0.12s" }}>
          <svg viewBox="0 0 600 480" className="ai-orbit-svg" aria-hidden="true">
            <defs>
              <radialGradient id="ai-core-glow">
                <stop offset="0" stopColor="#f0d68a" stopOpacity="0.55" />
                <stop offset="0.45" stopColor="#5fd0c6" stopOpacity="0.18" />
                <stop offset="1" stopColor="#5fd0c6" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="ai-letters" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fbefc8" />
                <stop offset="0.55" stopColor="#e8c877" />
                <stop offset="1" stopColor="#b98a35" />
              </linearGradient>
              <radialGradient id="ai-core" cx="40%" cy="35%" r="70%">
                <stop offset="0" stopColor="#2b3f9e" />
                <stop offset="0.6" stopColor="#152067" />
                <stop offset="1" stopColor="#0b1240" />
              </radialGradient>
              {TINTS.map((c, i) => (
                <radialGradient key={c} id={`ai-p${i}`} cx="35%" cy="30%" r="75%">
                  <stop offset="0" stopColor="#fff8e6" />
                  <stop offset="0.35" stopColor={c} />
                  <stop offset="1" stopColor="#0b1240" />
                </radialGradient>
              ))}
            </defs>
            <g className="ai-rings">
              <ellipse cx={CORE.x} cy={CORE.y} rx="262" ry="176" transform={`rotate(-6 ${CORE.x} ${CORE.y})`} />
              <ellipse cx={CORE.x} cy={CORE.y} rx="190" ry="122" transform={`rotate(9 ${CORE.x} ${CORE.y})`} />
              <ellipse cx={CORE.x} cy={CORE.y} rx="112" ry="74" />
            </g>
            {AT.map((p, i) => (
              <line key={i} x1={CORE.x} y1={CORE.y} x2={p.x} y2={p.y} className={`ai-spoke ai-spoke-${aiAreas[i].id}`} />
            ))}
            <circle cx={CORE.x} cy={CORE.y} r="118" fill="url(#ai-core-glow)" className="ai-breathe" />
            <circle cx={CORE.x} cy={CORE.y} r="54" fill="url(#ai-core)" stroke="#e8c877" strokeWidth="1.6" />
            <g className="ai-net" transform={`translate(${CORE.x} ${CORE.y})`}>
              {LINKS.map(([a, b], i) => (
                <line
                  key={i}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  className="ai-net-link"
                  style={{ animationDelay: `${((i * 7) % LINKS.length) * 0.17}s` }}
                />
              ))}
              {NODES.map((n, i) => (
                <circle
                  key={i}
                  cx={n.x}
                  cy={n.y}
                  r={n.x === 0 ? 4.2 : 3.8}
                  fill="url(#ai-letters)"
                  className="ai-net-node"
                  style={{ animationDelay: `${i * 0.31}s` }}
                />
              ))}
            </g>
            {AT.map((p, i) => (
              <g key={i} className={`ai-planet ai-planet-${aiAreas[i].id}`}>
                <circle cx={p.x} cy={p.y} r="31" fill="none" stroke={TINTS[i]} strokeOpacity="0.35" />
                <circle cx={p.x} cy={p.y} r="22" fill={`url(#ai-p${i})`} />
              </g>
            ))}
          </svg>
          {aiAreas.map((a, i) => (
            <a
              key={a.id}
              href={`#area-${a.id}`}
              data-area={a.id}
              className="ai-planet-link"
              style={{ left: `${(AT[i].x / 600) * 100}%`, top: `${(AT[i].y / 480) * 100}%` }}
            >
              <span className="ai-planet-hit" aria-hidden="true" />
              <span className="ai-planet-label">
                <AreaEmblem area={a.id} className="size-5" />
                {a.planet}
                <span className="ai-planet-count">
                  {a.services.length}
                  <span className="sr-only"> services</span>
                </span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
