import HeroLens from "@/components/motion/HeroLens";
import Rings from "@/components/Rings";
import SignalField from "@/components/SignalField";

function Copy({ title, intro, signal }: { title: string; intro: string; signal?: boolean }) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
      <h1
        className={`max-w-3xl font-display text-4xl font-semibold leading-tight tracking-tight sm:text-6xl ${
          signal ? "text-cream" : ""
        }`}
      >
        {title}
      </h1>
      <p
        className={`mt-6 max-w-2xl text-lg leading-8 ${
          signal ? "text-cream/80" : "text-ink/75"
        }`}
      >
        {intro}
      </p>
    </div>
  );
}

export default function PageHero({ title, intro }: { title: string; intro: string }) {
  return (
    <section className="hero-glow relative isolate overflow-hidden border-b border-gold/30 text-ink">
      <Rings className="pointer-events-none absolute -right-40 top-1/2 -z-10 h-[700px] w-[700px] -translate-y-1/2" />
      <Copy title={title} intro={intro} />
      <HeroLens>
        <SignalField />
        <div className="relative">
          <Copy title={title} intro={intro} signal />
        </div>
      </HeroLens>
    </section>
  );
}
