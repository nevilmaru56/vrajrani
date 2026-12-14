/* Gold line drawings for the five AI areas. Decorative only. */
export default function AreaEmblem({ area, className = "" }: { area: string; className?: string }) {
  return (
    <svg viewBox="0 0 56 56" className={`area-emblem ${className}`} aria-hidden="true">
      {area === "erp" && (
        <>
          <rect x="8" y="12" width="40" height="28" rx="3" className="ae-line" />
          <path d="M14 33l7-8 6 5 9-11" className="ae-gold" />
          <path d="M20 46h16M28 40v6" className="ae-line" />
          <circle cx="36" cy="19" r="2.2" className="ae-dot" />
        </>
      )}
      {area === "automation" && (
        <>
          <circle cx="14" cy="28" r="6" className="ae-line" />
          <circle cx="42" cy="16" r="6" className="ae-line" />
          <circle cx="42" cy="40" r="6" className="ae-line" />
          <path d="M20 26l16-8M20 30l16 8" className="ae-gold" />
          <circle cx="28" cy="22" r="1.8" className="ae-dot" />
          <circle cx="28" cy="34" r="1.8" className="ae-dot" />
        </>
      )}
      {area === "customers" && (
        <>
          <path d="M8 14h28a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H20l-8 7v-7H8a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4Z" className="ae-line" />
          <path d="M44 22h4a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-2v6l-7-6H30" className="ae-faint" />
          <path d="M13 22h18M13 28h12" className="ae-gold" />
        </>
      )}
      {area === "data" && (
        <>
          <ellipse cx="20" cy="14" rx="13" ry="5" className="ae-line" />
          <path d="M7 14v26c0 2.8 5.8 5 13 5s13-2.2 13-5V14" className="ae-line" />
          <path d="M7 27c0 2.8 5.8 5 13 5s13-2.2 13-5" className="ae-faint" />
          <path d="M40 46V35M46 46V27M52 46V31" className="ae-gold" />
          <circle cx="20" cy="14" r="1.8" className="ae-dot" />
        </>
      )}
      {area === "strategy" && (
        <>
          <circle cx="28" cy="28" r="18" className="ae-line" />
          <circle cx="28" cy="28" r="10" className="ae-faint" />
          <path d="M28 6v6M28 44v6M6 28h6M44 28h6" className="ae-line" />
          <path d="M28 28l9-12-12 9Z" className="ae-fill" />
          <circle cx="28" cy="28" r="2" className="ae-dot" />
        </>
      )}
    </svg>
  );
}
