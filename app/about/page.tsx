import type { Metadata } from "next";
import Image from "next/image";
import CtaBand from "@/components/CtaBand";
import Reveal from "@/components/motion/Reveal";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import { FeatherEye } from "@/components/icons";
import { expect, principles } from "@/lib/odoo-content";
import { h2 } from "@/lib/ui";

export const metadata: Metadata = {
  title: "About",
  description:
    "Vrajrani Solutions is a software consultancy for ERP, Odoo, AI and apps. Learn how we work and where our name comes from.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Software partners who plan for the long run"
        intro="Companies come to us when their processes have outgrown spreadsheets and disconnected tools, or when they want to bring AI into daily work."
      />

      <Section tone="white">
        <div className="grid gap-14 lg:grid-cols-2">
          <Reveal as="h2" className={h2}>What we do</Reveal>
          <div className="space-y-5 text-lg leading-8 text-ink/80">
            <p>
              We are a software solutions consultancy. We deliver complete ERP solutions, with a specialty in Odoo
              consultancy and training, along with AI solutions and automation, websites, Android and cross-platform
              apps and API integrations.
            </p>
            <p>
              We start with how your company earns and spends its time, then choose the tools. You get one team for
              the whole journey, from the first workshop to support after launch.
            </p>
          </div>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {principles.map((p) => (
            <article key={p.title} className="rounded-3xl border border-gold/40 bg-cream/50 p-8 shadow-sm">
              <FeatherEye className="h-8 w-6" />
              <h3 className="mt-4 font-display text-2xl font-semibold">{p.title}</h3>
              <p className="mt-3 leading-7 text-ink/75">{p.text}</p>
            </article>
          ))}
        </div>
      </Section>

      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#0b1240] to-royal-deep text-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="mx-auto w-full max-w-[340px]">
            <Image
              src="/brand/logo-hero-640.webp"
              alt="The Vrajrani Solutions logo: a crown above a V formed by a peacock feather and a flute, beside the letter R"
              width={640}
              height={777}
              sizes="340px"
              className="h-auto w-full [filter:drop-shadow(0_0_40px_rgba(232,200,119,0.25))]"
            />
          </div>
          <div>
            <h2 className={h2}>Why we are called Vrajrani</h2>
            <div className="mt-6 space-y-5 text-lg leading-8 text-cream/85">
              <p>
                Vraj, also written Braj, is the land where Krishna grew up and where Radha lived. There she is
                honoured as Radha Rani, the queen of Vraj. Our name joins the two words: Vraj, the land, and Rani, its
                queen.
              </p>
              <p>
                The crown, the peacock feather and the flute in our logo come from the same story. To us they stand
                for leadership that is wise and caring, which is what we mean by reign with intelligence.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Section tone="sand">
        <Reveal as="h2" className={h2}>What you can expect from us</Reveal>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {expect.map((item) => (
            <li key={item} className="flex gap-4 rounded-2xl bg-white/70 p-6 text-lg leading-8">
              <FeatherEye className="mt-2 h-5 w-4 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand />
    </>
  );
}
