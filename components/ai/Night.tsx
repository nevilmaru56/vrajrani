/* The night sky and the golden world beneath it, as on the home page story
   and the contact page. Decorative, drawn once on the server. */

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const STARS = (() => {
  const r = rng(41);
  return Array.from({ length: 160 }, (_, i) => ({
    x: r() * 1600,
    y: r() * 720,
    r: 0.5 + r() * 1.3,
    o: 0.25 + r() * 0.65,
    tw: i % 12 === 0,
    d: r() * 4,
  }));
})();

export function Stars({ className = "" }: { className?: string }) {
  return (
    <svg className={`night-stars ${className}`} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {STARS.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          opacity={s.o}
          className={s.tw ? "tw" : undefined}
          style={s.tw ? { animationDelay: `${s.d.toFixed(2)}s` } : undefined}
        />
      ))}
    </svg>
  );
}

export function World({ className = "" }: { className?: string }) {
  return (
    <svg className={`night-world ${className}`} viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="nw-air" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#1fb6c9" stopOpacity="0.15" />
          <stop offset="0.5" stopColor="#f0d68a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#1fb6c9" stopOpacity="0.15" />
        </linearGradient>
        <filter id="nw-blur" x="-10%" y="-200%" width="120%" height="500%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <clipPath id="nw-ground">
          <path d="M0,120 Q500,-10 1000,120 L1000,300 L0,300 Z" />
        </clipPath>
        <linearGradient id="nw-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="nw-mask" maskContentUnits="userSpaceOnUse">
          <rect x="0" y="40" width="1000" height="260" fill="url(#nw-fade)" />
        </mask>
      </defs>
      <path d="M0,120 Q500,-10 1000,120" className="nw-air" filter="url(#nw-blur)" />
      <path d="M0,120 Q500,-10 1000,120 L1000,300 L0,300 Z" className="nw-body" />
      <g clipPath="url(#nw-ground)" mask="url(#nw-mask)" className="nw-grid">
        {[1, 2, 3, 4, 5, 6, 7].map((k) => {
          const dy = k * k * 2.4 + k * 9;
          return <path key={`a${k}`} d={`M0,${120 + dy} Q500,${-10 + dy * 1.5} 1000,${120 + dy}`} vectorEffect="non-scaling-stroke" />;
        })}
        {Array.from({ length: 23 }, (_, i) => (
          <path key={`m${i}`} d={`M500,-60 L${500 + (i - 11) * 120},300`} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <path d="M0,120 Q500,-10 1000,120" className="nw-rim" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
