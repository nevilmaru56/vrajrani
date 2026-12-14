import { office, site } from "@/lib/site";

// vCard text needs commas, semicolons and backslashes escaped.
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");

/* "Save contact card" on the contact page: one tap adds us to a phone's contacts. */
export function GET() {
  const city = site.address.split(",")[0]?.trim() ?? "";
  const card = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${esc(site.name)}`,
    `ORG:${esc(site.name)}`,
    `TEL;TYPE=WORK,VOICE:${site.phone}`,
    `EMAIL;TYPE=INTERNET,WORK:${site.email}`,
    `URL:${site.url}`,
    `ADR;TYPE=WORK:;;;${esc(city)};;;${esc(office.place)}`,
    `NOTE:${esc(`${site.tagline}. ${site.description} Office hours: ${site.hours}.`)}`,
    "END:VCARD",
    "",
  ].join("\r\n");
  return new Response(card, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="vrajrani-solutions.vcf"',
    },
  });
}
