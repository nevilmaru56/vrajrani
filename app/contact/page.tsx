import type { Metadata } from "next";
import AfterSend from "@/components/contact/AfterSend";
import ContactCard from "@/components/contact/ContactCard";
import Desk from "@/components/contact/Desk";
import Faq, { faq } from "@/components/contact/Faq";
import SkyHero from "@/components/contact/SkyHero";
import { office, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Plan an ERP, Odoo, AI or app project, book a free 30-minute call, or get support for a running system. See when we reply, on your own clock.",
  alternates: { canonical: "/contact" },
};

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

const hours = {
  "@type": "OpeningHoursSpecification",
  dayOfWeek: office.days.map((d) => days[d]),
  opens: hhmm(office.open),
  closes: hhmm(office.close),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      name: `Contact ${site.name}`,
      url: `${site.url}/contact`,
      mainEntity: {
        "@type": "Organization",
        name: site.name,
        url: site.url,
        email: site.email,
        telephone: site.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: site.address.split(",")[0]?.trim(),
          addressCountry: "IN",
        },
        contactPoint: [
          { "@type": "ContactPoint", contactType: "sales", email: site.email, telephone: site.phone, availableLanguage: ["English"], hoursAvailable: hours },
          { "@type": "ContactPoint", contactType: "technical support", email: site.email, telephone: site.phone, availableLanguage: ["English"], hoursAvailable: hours },
        ],
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SkyHero />
      <section id="inquiry" aria-label="Contact form" className="relative z-10 -mt-[110px] scroll-mt-24 overflow-x-clip px-3 pb-24 sm:px-6">
        <Desk />
      </section>
      <section className="border-t border-gold/20 bg-cream">
        <div className="mx-auto grid max-w-6xl gap-16 px-6 py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <AfterSend />
          <ContactCard />
        </div>
      </section>
      <section className="border-t border-gold/20 bg-sand/50">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <Faq />
        </div>
      </section>
    </>
  );
}
