import type { ReactNode } from "react";

const tones = {
  cream: "bg-cream text-ink",
  white: "bg-white text-ink",
  sand: "bg-sand text-ink",
  peacock:
    "bg-gradient-to-br from-royal to-forest text-cream [&_a:focus-visible]:outline-gold-light",
} as const;

export default function Section({
  tone = "cream",
  id,
  children,
}: {
  tone?: keyof typeof tones;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={tones[tone]}>
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">{children}</div>
    </section>
  );
}
