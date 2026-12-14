import HeroContent from "@/components/HeroContent";
import HeroLens from "@/components/motion/HeroLens";
import Rings from "@/components/Rings";
import SignalField from "@/components/SignalField";

export default function Hero() {
  return (
    <section className="hero-glow relative isolate overflow-hidden text-ink">
      <Rings
        animate
        className="pointer-events-none absolute -right-56 top-1/2 -z-10 hidden h-[900px] w-[900px] -translate-y-1/2 lg:block"
      />

      <HeroContent />

      <HeroLens>
        <SignalField />
        <div className="relative">
          <HeroContent signal />
        </div>
      </HeroLens>
    </section>
  );
}
