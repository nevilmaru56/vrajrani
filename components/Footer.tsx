import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

const services = [
  "Odoo consulting and implementation",
  "Odoo migration and upgrades",
  "Odoo training and support",
  "Complete ERP solutions",
  "AI solutions",
  "Web and app development",
  "API integration",
];

const company = [
  { href: "/services", label: "Services" },
  { href: "/odoo", label: "Odoo" },
  { href: "/ai", label: "AI" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms of use" },
];

export default function Footer() {
  return (
    <footer className="border-t-4 border-gold bg-charcoal text-cream/75 [&_a:focus-visible]:outline-gold-light">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src="/brand/logo-mark.webp"
              alt=""
              width={128}
              height={128}
              className="size-12 rounded-xl bg-cream p-1"
            />
            <p className="font-display text-3xl font-semibold text-cream">
              {site.tagline}
            </p>
          </div>
          <p className="mt-5 max-w-sm leading-7">{site.description}</p>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-gold-light">
            Services
          </h2>
          <ul className="mt-4 space-y-2 text-sm leading-6">
            {services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-gold-light">
            Company
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {company.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="hover:text-gold-light">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-gold-light">
            Contact
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a href={`mailto:${site.email}`} className="hover:text-gold-light">
                {site.email}
              </a>
            </li>
            <li>
              <a href={site.phoneHref} className="hover:text-gold-light">
                {site.phone}
              </a>
            </li>
            <li>
              <a href={site.whatsappHref} className="hover:text-gold-light">
                WhatsApp
              </a>
            </li>
            <li>{site.address}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto max-w-6xl px-6 py-6 text-sm text-cream/60">
          <p>© 2026 {site.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
