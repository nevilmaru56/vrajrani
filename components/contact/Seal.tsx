"use client";

import { useId } from "react";

/* A wax seal in Krishna blue, pressed with our logo. The reference number
   runs around the rim. */
const BLOB = (() => {
  const n = 72;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 53 + Math.sin(i * 0.9) * 1.6 + Math.cos(i * 2.3) * 1.2 + Math.sin(i * 5.1) * 0.8;
    d += `${i ? " L" : "M"}${(60 + Math.cos(a) * r).toFixed(2)},${(60 + Math.sin(a) * r).toFixed(2)}`;
  }
  return `${d} Z`;
})();

export default function Seal({ reference, className = "" }: { reference: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}w`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#4a62d6" />
          <stop offset="0.5" stopColor="#1d2f8f" />
          <stop offset="1" stopColor="#0b1347" />
        </radialGradient>
        <radialGradient id={`${id}s`} cx="50%" cy="50%" r="50%">
          <stop offset="0.82" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </radialGradient>
        <path id={`${id}r`} d="M60,60 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
      </defs>
      <path d={BLOB} fill={`url(#${id}w)`} />
      <path d={BLOB} fill={`url(#${id}s)`} />
      <circle cx="60" cy="60" r="43.5" fill="none" stroke="#08103a" strokeOpacity="0.7" strokeWidth="3" />
      <circle cx="59.3" cy="59.3" r="43.5" fill="none" stroke="#9fb0ff" strokeOpacity="0.35" strokeWidth="1" />
      <text fill="#e8c877" fontSize="7" letterSpacing="1.3" style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>
        <textPath href={`#${id}r`} startOffset="25%" textAnchor="middle">
          {reference}
        </textPath>
      </text>
      <image href="/brand/logo-mark-256.webp" x="35" y="34" width="50" height="50" />
    </svg>
  );
}
