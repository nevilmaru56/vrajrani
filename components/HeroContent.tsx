import ButtonLink from "@/components/ButtonLink";
import HeroLogo from "@/components/HeroLogo";
import Logo3D from "@/components/motion/Logo3D";

/* The hero text and logo. It is rendered twice with the same layout: once on
   the cream page, and once in light colors inside the lens (signal). Because
   the layout is identical, the two line up exactly. */
export default function HeroContent({ signal = false }: { signal?: boolean }) {
  const rise = (delay: string) =>
    signal ? undefined : { animationDelay: delay };
  const riseClass = signal ? "" : "rise";

  return (
    <div className="hero-grid mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 sm:py-20 lg:grid-cols-[1.12fr_1fr] lg:py-24">
      <div>
        <h1
          className={`font-display text-[clamp(3.25rem,1.2rem+6.4vw,8rem)] font-semibold leading-[0.98] tracking-tight ${
            signal ? "text-cream" : ""
          }`}
        >
          <span className={`${riseClass} block`} style={rise("0.1s")}>
            Reign with
          </span>
          <span className={`${riseClass} block`} style={rise("0.25s")}>
            Intelligence
          </span>
        </h1>

        <p
          className={`${riseClass} mt-7 max-w-xl text-lg leading-8 ${
            signal ? "text-cream/80" : "text-ink/75"
          }`}
          style={rise("0.4s")}
        >
          Vrajrani Solutions designs ERP systems, AI tools and cross-platform
          software, and helps teams get real value from Odoo through
          consultancy and training.
        </p>

        <div
          className={`${riseClass} mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap`}
          style={rise("0.55s")}
        >
          <ButtonLink href="/contact?mode=call#inquiry">Book a free consultation</ButtonLink>
          <ButtonLink href="/odoo" variant={signal ? "light" : "outline"}>
            Explore Odoo services
          </ButtonLink>
        </div>
      </div>

      <div className={`${signal ? "" : "settle"} hero-logo mx-auto w-full max-w-[400px] sm:max-w-[520px] lg:max-w-[580px]`}>
        <Logo3D signal={signal}>
          <HeroLogo signal={signal} />
        </Logo3D>
      </div>
    </div>
  );
}
