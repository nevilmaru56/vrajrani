import ButtonLink from "@/components/ButtonLink";
import Rings from "@/components/Rings";
import { FeatherEye } from "@/components/icons";

/* The closing band on every inner page: one clear next step. */
export default function CtaBand({
  title = "Tell us where you want to start.",
  text = "The first conversation is free. You leave it with a clear next step, whatever you decide.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#0b1240] via-royal-deep to-forest text-cream [&_a:focus-visible]:outline-gold-light">
      <Rings className="pointer-events-none absolute -right-40 top-1/2 -z-10 h-[620px] w-[620px] -translate-y-1/2 opacity-60" />
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:py-24 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <FeatherEye className="h-10 w-7" />
          <h2 className="mt-6 font-display text-4xl font-semibold leading-tight sm:text-5xl">{title}</h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-cream/80">{text}</p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row lg:flex-col lg:items-start">
          <ButtonLink href="/contact?mode=call#inquiry">Book a free consultation</ButtonLink>
          <ButtonLink href="/services" variant="light">
            See every service
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
