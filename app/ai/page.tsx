import type { Metadata } from "next";
import AreaEmblem from "@/components/ai/AreaEmblem";
import AiHero from "@/components/ai/AiHero";
import AreaNav from "@/components/ai/AreaNav";
import DeepLinks from "@/components/ai/DeepLinks";
import { Stars } from "@/components/ai/Night";
import ServiceRow from "@/components/ai/ServiceRow";
import CtaBand from "@/components/CtaBand";
import { aiAreas, aiServiceCount } from "@/lib/ai-services";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "AI services",
  description: `${aiServiceCount} AI services in five areas: AI inside Odoo and your ERP, automation and AI connectors, AI for your customers, data and insight, and strategy, building and training.`,
  alternates: { canonical: "/ai" },
};

const steps: [string, string][] = [
  ["Find the right first step", "A free 30-minute call, then a short workshop to choose the use with the best return."],
  ["Prove it on your data", "A working prototype on your real documents and numbers, so you see it work before you invest more."],
  ["Build it in", "We connect it to Odoo, WhatsApp, email and the tools your team already uses every day."],
  ["Measure and improve", "We track accuracy and the time saved, and a person stays in control of what matters."],
];

const promises: [string, string][] = [
  ["Not used to train public models", "We set up AI services so your data is not used to train anyone's public models."],
  ["Private when it must be", "Sensitive work can run on private models, on your own servers or a private cloud."],
  ["Your access rules", "AI sees only what each person is allowed to see, the same as in your ERP."],
  ["Written down", "We document which data goes where, following India's DPDP Act and the EU's GDPR."],
];

let position = 0;
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: `${site.name} AI services`,
  itemListElement: aiAreas.flatMap((a) =>
    a.services.map((s) => ({
      "@type": "ListItem",
      position: ++position,
      item: {
        "@type": "Service",
        name: s.title,
        description: s.what,
        category: a.title,
        url: `${site.url}/ai#svc-${s.id}`,
        provider: { "@type": "Organization", name: site.name, url: site.url },
      },
    })),
  ),
};

export default function AiPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <DeepLinks />
      <AiHero />
      <AreaNav />

      <div id="areas" className="scroll-mt-12">
        {aiAreas.map((area, i) => (
          <section
            key={area.id}
            id={`area-${area.id}`}
            aria-labelledby={`area-${area.id}-title`}
            className={`ai-area scroll-mt-12 ${i % 2 ? "bg-sand/45" : "bg-cream"}`}
          >
            <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 sm:py-24 lg:grid-cols-[0.85fr_1.15fr]">
              <div className="ai-area-intro">
                <AreaEmblem area={area.id} className="size-14" />
                <p className="mt-5 font-mono text-[13px] font-semibold text-gold-deep">
                  Area {i + 1} of {aiAreas.length}
                </p>
                <h2 id={`area-${area.id}-title`} className="mt-2 text-balance font-display text-4xl font-semibold leading-[1.08] sm:text-5xl">
                  {area.title}
                </h2>
                <p className="mt-5 max-w-md text-lg leading-8 text-ink/75">{area.text}</p>
                <ul className="ai-outcomes mt-7">
                  {area.outcomes.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
                <p className="mt-8 font-mono text-[13px] text-ink/65">
                  {area.services.length} services to explore. Open any one for the full picture.
                </p>
              </div>
              <div className="ai-list">
                {area.services.map((s) => (
                  <ServiceRow key={s.id} s={s} />
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="relative isolate overflow-hidden bg-[#0b1240] text-cream" aria-labelledby="ai-how-title">
        <Stars className="opacity-60" />
        <div className="relative mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <h2 id="ai-how-title" className="max-w-2xl font-display text-4xl font-semibold leading-tight sm:text-5xl">
            How we bring AI into a business
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-cream/80">
            Small, proven steps. Each one shows its value before the next one starts.
          </p>
          <ol className="ai-steps mt-14">
            {steps.map(([t, d]) => (
              <li key={t}>
                <h3 className="font-display text-2xl font-semibold leading-snug">{t}</h3>
                <p className="mt-2 leading-7 text-cream/75">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-cream" aria-labelledby="ai-data-title">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 sm:py-24 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <h2 id="ai-data-title" className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
              Your data stays yours
            </h2>
            <p className="mt-5 max-w-md text-lg leading-8 text-ink/75">
              AI is only useful if you can trust it with your business. These are the rules we build by.
            </p>
          </div>
          <dl className="ai-promises">
            {promises.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <CtaBand
        title="Bring AI into your business, one step at a time."
        text="Tell us about one process that takes too long. In a free 30-minute call we show where AI would save you the most."
      />
    </>
  );
}
