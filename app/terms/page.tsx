import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of use",
  description: `Terms for using the ${site.name} website.`,
};

// TODO: This is a starting template. Have it reviewed by a legal professional before launch.
const sections = [
  {
    title: "Using this website",
    text: "This website gives general information about our services. You may use it for lawful purposes only.",
  },
  {
    title: "No guarantee of results",
    text: "Information on this site is provided in good faith. Project scope, price and timeline are agreed in a written proposal or contract, not on this website.",
  },
  {
    title: "Intellectual property",
    text: `The content, design and logo on this site belong to ${site.name} unless stated otherwise. Please ask before reusing them.`,
  },
  {
    title: "Third-party links",
    text: "We are not responsible for the content or practices of websites we link to.",
  },
  {
    title: "Questions",
    text: `If you have any questions about these terms, write to ${site.email}.`,
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHero
        title="Terms of use"
        intro="The basic rules for using this website."
      />
      <Section tone="cream">
        <div className="max-w-3xl space-y-10">
          {sections.map((s) => (
            <div key={s.title}>
              <h2 className="font-display text-3xl font-semibold">{s.title}</h2>
              <p className="mt-3 text-lg leading-8 text-ink/80">{s.text}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
