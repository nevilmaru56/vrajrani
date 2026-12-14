import type { Metadata } from "next";
import ButtonLink from "@/components/ButtonLink";
import Section from "@/components/Section";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <Section tone="cream">
      <div className="max-w-2xl py-10">
        <h1 className="font-display text-5xl font-semibold leading-tight sm:text-6xl">
          This page does not exist
        </h1>
        <p className="mt-5 text-lg leading-8 text-ink/75">
          The link may be broken, or the page may have moved.
        </p>
        <div className="mt-10">
          <ButtonLink href="/">Back to the homepage</ButtonLink>
        </div>
      </div>
    </Section>
  );
}
