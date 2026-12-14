import type { Metadata } from "next";
import ButtonLink from "@/components/ButtonLink";
import CtaBand from "@/components/CtaBand";
import CountUp from "@/components/motion/CountUp";
import Reveal from "@/components/motion/Reveal";
import PageHero from "@/components/PageHero";
import ProcessStepper from "@/components/ProcessStepper";
import Rings from "@/components/Rings";
import Section from "@/components/Section";
import ServiceCard from "@/components/ServiceCard";
import SignalField from "@/components/SignalField";
import StackedServices from "@/components/StackedServices";
import { FeatherEye } from "@/components/icons";
import { industries, stats, trustBadges } from "@/lib/proof";
import { odooServices, otherServices } from "@/lib/services";
import { h2 } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Services",
  description:
    "ERP and Odoo consultancy, implementation, migration, customization, reporting and training, plus AI solutions, automation flows, Android and web apps and API integration.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Software that runs, connects and grows your business"
        intro="Complete ERP and Odoo, AI and automation, Android and web apps, and the integrations that tie them together. One team, from the first workshop to daily support."
      />

      <Section tone="white">
        <ul className="flex flex-wrap justify-center gap-3">
          {trustBadges.map((b) => (
            <li key={b} className="rounded-full border border-gold/40 bg-cream/60 px-5 py-2 font-mono text-[13px] font-medium text-ink/85">
              {b}
            </li>
          ))}
        </ul>
        <dl className="mt-14 grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="border-gold/40 px-4 text-center lg:border-l lg:first:border-l-0">
              <dt className="font-display text-6xl font-semibold text-royal [font-variant-numeric:lining-nums]">
                <CountUp value={s.value} />
              </dt>
              <dd className="mx-auto mt-2 max-w-[14rem] leading-6 text-ink/75">{s.label}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="odoo-services" tone="cream">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <Reveal as="h2" className={`max-w-xl ${h2}`}>Odoo services, from first idea to daily support</Reveal>
          <p className="max-w-xl text-lg leading-8 text-ink/75">
            Odoo is our specialty. Whether you are choosing a system, moving from an old one or improving the one you
            have, we cover each step.
          </p>
        </div>
        <StackedServices services={odooServices} />
        <div className="mt-14">
          <article className="relative isolate flex flex-col overflow-hidden rounded-3xl bg-gradient-to-b from-forest to-[#08303a] p-8 text-cream ring-1 ring-gold [&_a:focus-visible]:outline-gold-light">
            <Rings className="pointer-events-none absolute -bottom-32 -right-32 -z-10 h-[420px] w-[420px]" />
            <FeatherEye className="h-10 w-7" />
            <h3 className="mt-6 font-display text-3xl font-semibold leading-tight">Not sure which service you need?</h3>
            <p className="mt-4 leading-7 text-cream/85">
              Tell us where you are today. We will point you to the right first step, with no obligation.
            </p>
            <div className="mt-auto flex flex-wrap gap-4 pt-8">
              <ButtonLink href="/contact?mode=guide#inquiry">Help me choose</ButtonLink>
              <ButtonLink href="/odoo" variant="light">
                Explore Odoo apps
              </ButtonLink>
            </div>
          </article>
        </div>
      </Section>

      <Section id="software" tone="white">
        <div className="max-w-2xl">
          <Reveal as="h2" className={h2}>More ways we build software</Reveal>
          <p className="mt-5 text-lg leading-8 text-ink/75">
            Beyond Odoo, we design complete systems, add AI to everyday work and build the websites and apps your
            customers use.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {otherServices.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </Section>

      <Section tone="sand">
        <Reveal as="h2" className={`max-w-2xl ${h2}`}>How a project runs</Reveal>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/75">
          Five clear stages, so you always know what happens next. Select a stage to see what it involves.
        </p>
        <ProcessStepper />
      </Section>

      <section className="relative isolate overflow-hidden bg-gradient-to-br from-forest via-[#0a3a40] to-royal-deep text-cream">
        <div className="absolute inset-0 -z-10 opacity-45">
          <SignalField labels={false} />
        </div>
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <div className="max-w-2xl">
            <Reveal as="h2" className={h2}>Solutions for the way your industry works</Reveal>
            <p className="mt-5 text-lg leading-8 text-cream/80">
              We set up Odoo around the daily routines of your business, using the apps that matter most to your
              sector.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {industries.map((i) => (
              <div key={i.title} className="rounded-3xl border border-cream/15 bg-forest/70 p-8 backdrop-blur-sm transition-colors hover:border-gold-light">
                <h3 className="font-display text-2xl font-semibold">{i.title}</h3>
                <p className="mt-3 leading-7 text-cream/80">{i.text}</p>
                <p className="mt-5 border-t border-gold-light/40 pt-4 font-mono text-[12px] leading-6 text-gold-light">{i.apps}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
