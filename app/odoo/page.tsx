import type { Metadata } from "next";
import CtaBand from "@/components/CtaBand";
import IntegrationMap from "@/components/IntegrationMap";
import Reveal from "@/components/motion/Reveal";
import OdooExplorer from "@/components/OdooExplorer";
import PageHero from "@/components/PageHero";
import SavingsCalculator from "@/components/SavingsCalculator";
import Section from "@/components/Section";
import { FeatherEye, IconCap } from "@/components/icons";
import { faqs, phases, tracks } from "@/lib/odoo-content";
import { h2 } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Odoo consultancy and training",
  description:
    "Odoo implementation, migration, upgrades, customization, connectors, reporting and training in India, for Community and Enterprise.",
  alternates: { canonical: "/odoo" },
};

export default function OdooPage() {
  return (
    <>
      <PageHero
        title="Odoo, set up around the way you work"
        intro="Choose the apps you need, see what changes for your team, and plan a rollout with people who do Odoo every day. Community or Enterprise, new setup or migration."
      />

      <Section tone="cream">
        <div className="max-w-2xl">
          <Reveal as="h2" className={h2}>Explore Odoo, one app at a time</Reveal>
          <p className="mt-5 text-lg leading-8 text-ink/75">
            Pick an app to see what we set up for you and what changes for your team. Build a list of the ones you
            need and send it to us in one click.
          </p>
        </div>
        <div className="mt-12">
          <OdooExplorer />
        </div>
      </Section>

      <Section tone="white">
        <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Reveal as="h2" className={h2}>How an Odoo project runs</Reveal>
            <p className="mt-5 max-w-md text-lg leading-8 text-ink/75">
              A structured path from your first question to a system your team trusts. Each stage ends with
              something you can review.
            </p>
          </div>
          <ol className="space-y-8">
            {phases.map((p, i) => (
              <li key={p.title} className="flex gap-5">
                <span className="gold-grad grid size-11 shrink-0 place-items-center rounded-full font-display text-xl font-semibold text-ink">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-semibold">{p.title}</h3>
                  <p className="mt-1 leading-7 text-ink/75">{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section id="training" tone="sand">
        <div className="flex items-center gap-4">
          <span className="grid size-12 place-items-center rounded-xl bg-royal text-gold-light">
            <IconCap className="size-6" />
          </span>
          <Reveal as="h2" className={h2}>Odoo training</Reveal>
        </div>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-ink/75">
          Training uses your own data and processes, so people practise the work they do every day. Sessions can run
          online or at your office.
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {tracks.map((t) => (
            <article key={t.title} className="rounded-3xl border border-gold/40 bg-white p-8 shadow-sm">
              <FeatherEye className="h-7 w-5" />
              <h3 className="mt-4 font-display text-2xl font-semibold">{t.title}</h3>
              <p className="mt-2 leading-7 text-ink/75">{t.text}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section tone="cream">
        <div className="max-w-2xl">
          <Reveal as="h2" className={h2}>Estimate the time you could win back</Reveal>
          <p className="mt-5 text-lg leading-8 text-ink/75">
            Move the sliders to match your team. The result is an illustration based on your own numbers.
          </p>
        </div>
        <div className="mt-12">
          <SavingsCalculator />
        </div>
      </Section>

      <Section tone="white">
        <IntegrationMap />
      </Section>

      <Section tone="sand">
        <Reveal as="h2" className={h2}>Questions we hear often</Reveal>
        <div className="mt-10 max-w-3xl">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-ink/15 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-2xl font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="text-3xl leading-none text-gold-dark transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl leading-7 text-ink/75">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>

      <CtaBand title="Ready to plan your Odoo rollout?" />
    </>
  );
}
