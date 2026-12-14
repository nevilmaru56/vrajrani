/* A slow ticker of everything we offer. Pauses on hover, and stands still for
   people who prefer reduced motion. */
function Diamond() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className="mx-8 size-3 shrink-0 text-gold"
      fill="currentColor"
    >
      <path d="M6 0l6 6-6 6-6-6z" />
    </svg>
  );
}

export default function Marquee({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="m-0 flex shrink-0 list-none flex-nowrap items-center p-0"
      style={{ display: "flex", flexDirection: "row" }}
    >
      {items.map((t) => (
        <li key={t} className="flex items-center">
          <span className="whitespace-nowrap font-display text-3xl font-medium text-ink/85 sm:text-4xl">
            {t}
          </span>
          <Diamond />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="marquee overflow-hidden border-y border-gold/30 bg-sand py-5">
      <div
        className="marquee-track"
        style={{ display: "flex", flexWrap: "nowrap", width: "max-content" }}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
