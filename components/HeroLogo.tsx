"use client";

import Image from "next/image";

/* Pre-encoded hero logos at three sizes, so phones, laptops and sharp
   (high-density) screens each get a logo that is never stretched. */
const heroLoader = ({ width }: { width: number }) =>
  `/brand/logo-hero-${width <= 760 ? 640 : width <= 900 ? 900 : 1400}.webp?w=${width}`;

/* signal: the x-ray copy used inside the lens. It is decorative, so it has no
   alt text and does not compete for the preload. */
export default function HeroLogo({ signal = false }: { signal?: boolean }) {
  const filter = signal
    ? "[filter:brightness(1.12)_drop-shadow(0_0_28px_rgba(232,200,119,0.35))]"
    : "[filter:drop-shadow(0_8px_10px_rgba(20,24,29,0.14))]";
  return (
    <div className="relative">
      <Image
        src="/brand/logo-hero-900.webp"
        alt={
          signal
            ? ""
            : "Vrajrani Solutions logo: a golden crown above a V and R monogram formed by a peacock feather and a flute"
        }
        width={900}
        height={1092}
        priority={!signal}
        // The x-ray copy uses the same file, already loaded by the main logo.
        loading={signal ? "eager" : undefined}
        fetchPriority={signal ? "auto" : "high"}
        loader={heroLoader}
        sizes="(min-width: 1024px) 480px, 90vw"
        className={`logo-full h-auto w-full ${filter}`}
      />
    </div>
  );
}
