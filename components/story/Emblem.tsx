/* Small gold line drawings that mark the three acts of the home page story:
   a door opening onto a night sky, a system in orbit, and the crown over a
   ringed world. Decorative only. */
export default function Emblem({ kind, className = "" }: { kind: "door" | "orbit" | "crown"; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`emblem ${className}`} aria-hidden="true">
      {kind === "door" && (
        <>
          <path d="M10 42V20a12 12 0 0 1 24 0v22Z" className="em-night" />
          <path d="M10 42V20a12 12 0 0 1 24 0v22Z" className="em-line" />
          <circle cx="17" cy="24" r="0.9" className="em-star" />
          <circle cx="25" cy="18" r="1.3" className="em-star" />
          <circle cx="21" cy="31" r="0.8" className="em-star" />
          <circle cx="28.5" cy="27" r="0.7" className="em-star" />
          <path d="M34 42 41 38.5V17.5L34 20Z" className="em-door" />
          <path d="M4 42h40" className="em-line" />
        </>
      )}
      {kind === "orbit" && (
        <>
          <circle cx="24" cy="24" r="4.2" className="em-sun" />
          <g className="em-spin">
            <ellipse cx="24" cy="24" rx="19" ry="8" transform="rotate(-24 24 24)" className="em-line" />
            <circle cx="41" cy="16.5" r="2.2" className="em-dot" />
          </g>
          <g className="em-spin em-slow">
            <ellipse cx="24" cy="24" rx="13" ry="18" transform="rotate(30 24 24)" className="em-faint" />
            <circle cx="15.5" cy="9.5" r="1.7" className="em-dot" />
          </g>
        </>
      )}
      {kind === "crown" && (
        <>
          <circle cx="24" cy="31" r="10" className="em-line" />
          <ellipse cx="24" cy="31" rx="19" ry="4.6" transform="rotate(-10 24 31)" className="em-faint" />
          <path d="M14.5 17 17 7l4.4 6L24 4.5 26.6 13 31 7l2.5 10Z" className="em-crown" />
          <path d="M15 19.5h18" className="em-line" />
        </>
      )}
    </svg>
  );
}
