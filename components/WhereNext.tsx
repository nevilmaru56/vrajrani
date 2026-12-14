import Link from "next/link";
import { FeatherEye } from "@/components/icons";
import { aiServiceCount } from "@/lib/ai-catalog";

const places = [
  { href: "/services", title: "Services", text: "ERP and Odoo, AI and automation, Android and web apps, integrations." },
  { href: "/odoo", title: "Odoo", text: "Explore the apps, plan a rollout, estimate the time you could win back." },
  { href: "/ai", title: "AI", text: `${aiServiceCount} AI services in five areas, from your ERP to your customers.` },
  { href: "/about", title: "About", text: "How we work, what to expect, and where the name Vrajrani comes from." },
  { href: "/contact", title: "Contact", text: "Choose a service or answer a few questions. The first conversation is free." },
];

/* After the story: clear doors into the rest of the site. */
export default function WhereNext() {
  return (
    <section className="bg-cream text-ink">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <h2 className="max-w-2xl font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Where would you like to go next?
        </h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {places.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="group flex flex-col rounded-3xl border border-gold/40 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-gold-dark hover:shadow-md sm:last:col-span-2 lg:last:col-span-1"
            >
              <FeatherEye className="h-8 w-6" />
              <span className="mt-5 font-display text-3xl font-semibold">{p.title}</span>
              <span className="mt-3 leading-7 text-ink/75">{p.text}</span>
              <span className="mt-auto pt-6 font-mono text-[13px] font-semibold text-royal underline decoration-gold decoration-2 underline-offset-8">
                Open {p.title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
