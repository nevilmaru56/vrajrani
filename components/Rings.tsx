const radii = [110, 170, 230, 290, 350];

export default function Rings({
  animate = false,
  className = "",
}: {
  animate?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 800"
      fill="none"
      className={className}
    >
      {radii.map((r, i) => (
        <circle
          key={r}
          cx={400}
          cy={400}
          r={r}
          pathLength={1}
          className={`${i % 2 === 0 ? "ring-a" : "ring-b"} ${animate ? "ring-draw" : ""}`}
          style={animate ? { animationDelay: `${i * 0.18}s` } : undefined}
        />
      ))}
    </svg>
  );
}
