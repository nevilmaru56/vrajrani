import CopyButton from "@/components/CopyButton";
import { site } from "@/lib/site";

/* Our details as a card you could hold: every way to reach us, and a vCard to
   save us to your phone in one tap. */
export default function ContactCard() {
  const wa = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent("Hello Vrajrani Solutions,")}`;
  return (
    <aside className="vcard" aria-labelledby="vcard-title">
      <div className="vcard-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-mark-256.webp" alt="" width={256} height={256} loading="lazy" className="vcard-logo" />
        <h2 id="vcard-title" className="vcard-name">
          <span className="brand-gold">Vrajrani</span> <span className="brand-gold-small">Solutions</span>
        </h2>
        <p className="vcard-tag">{site.tagline}</p>
      </div>
      <dl className="vcard-rows">
        <div>
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <CopyButton value={site.email} label="email address" />
          </dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>
            <a href={site.phoneHref}>{site.phone}</a>
            <CopyButton value={site.phone} label="phone number" />
          </dd>
        </div>
        <div>
          <dt>WhatsApp</dt>
          <dd>
            <a href={wa}>Send us a message</a>
          </dd>
        </div>
        <div>
          <dt>Office</dt>
          <dd>{site.address}</dd>
        </div>
        <div>
          <dt>Hours</dt>
          <dd>{site.hours}</dd>
        </div>
      </dl>
      <a href="/contact/vcard" download className="vcard-save">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />
        </svg>
        Save our contact card
      </a>
    </aside>
  );
}
