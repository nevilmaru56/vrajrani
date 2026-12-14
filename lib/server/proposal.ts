import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { describeEngagement, label, priorities } from "@/lib/inquiry/options";
import type { Lead } from "@/lib/server/leads";
import { site } from "@/lib/site";

// The built-in PDF fonts only cover basic Latin, so other characters are simplified.
const clean = (s: string) =>
  s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/₹/g, "Rs ")
    .replace(/[^\x09\x0a\x0d\x20-\x7e -ÿ]/g, "");

const INK = rgb(0.08, 0.1, 0.12);
const GOLD = rgb(0.78, 0.59, 0.18);
const ROYAL = rgb(0.11, 0.18, 0.56);
const GRAY = rgb(0.36, 0.38, 0.41);

export async function buildProposal(lead: Lead): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const serif = await doc.embedFont(StandardFonts.TimesRomanBold);
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const W = 595;
  const H = 842;
  const M = 54;
  let page: PDFPage;
  let y = 0;

  const newPage = () => {
    page = doc.addPage([W, H]);
    page.drawRectangle({ x: 0, y: H - 10, width: W, height: 10, color: GOLD });
    y = H - 60;
  };
  const need = (h: number) => {
    if (y - h < 60) newPage();
  };

  const wrap = (text: string, font: PDFFont, size: number, width: number) => {
    const out: string[] = [];
    for (const para of clean(text).split("\n")) {
      let line = "";
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const test = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(test, size) > width && line) {
          out.push(line);
          line = word;
        } else line = test;
      }
      out.push(line);
    }
    return out;
  };

  const write = (
    text: string,
    opts: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb>; indent?: number; gap?: number } = {},
  ) => {
    const font = opts.font ?? sans;
    const size = opts.size ?? 10.5;
    const indent = opts.indent ?? 0;
    const lines = wrap(text, font, size, W - 2 * M - indent);
    for (const ln of lines) {
      need(size + 6);
      page.drawText(ln, { x: M + indent, y, size, font, color: opts.color ?? INK });
      y -= size + 4.5;
    }
    y -= opts.gap ?? 0;
  };

  const heading = (t: string) => {
    need(40);
    y -= 8;
    write(t, { font: serif, size: 15, color: ROYAL, gap: 2 });
    page.drawLine({ start: { x: M, y: y + 6 }, end: { x: M + 40, y: y + 6 }, thickness: 1.5, color: GOLD });
    y -= 8;
  };

  const bullets = (items: string[]) => {
    for (const it of items.filter(Boolean)) {
      need(16);
      page.drawText("-", { x: M + 4, y, size: 10.5, font: bold, color: GOLD });
      write(it, { indent: 16 });
    }
    y -= 4;
  };

  const v = lead.values;
  const e = lead.estimate;
  const priority = priorities.find((p) => p.id === v.priority);

  newPage();
  write(clean(site.name), { font: serif, size: 24, color: ROYAL });
  write(clean(site.tagline), { size: 10, color: GRAY, gap: 14 });
  write("Project estimate", { font: serif, size: 22, gap: 2 });
  write(
    `Prepared for ${v.name}${v.company ? `, ${v.company}` : ""}. Reference ${lead.id.slice(0, 8).toUpperCase()}. ${new Date(lead.createdAt).toDateString()}.`,
    { color: GRAY, gap: 6 },
  );
  write(
    "This is a first estimate based on what you told us. It is not a quotation. We will confirm scope, timeline and cost together after we speak.",
    { size: 9.5, color: GRAY },
  );

  heading("What you asked for");
  bullets([
    `Service: ${[v.service, ...v.extras].map(label).join("; ")}`,
    `Industry and sector: ${v.industry}, ${v.sector}`,
    `Way of working: ${describeEngagement(v)}`,
    `Priority: ${priority ? `${priority.label}, ${priority.hint.toLowerCase()}` : "not given"}${v.priorityNote ? `. ${v.priorityNote}` : ""}`,
  ]);
  write(v.description, { size: 10, color: GRAY });

  if (e) {
    heading("Our understanding");
    write(e.summary, { gap: 4 });
    bullets(e.understanding);

    if (e.phases.length) {
      heading("Suggested approach");
      for (const p of e.phases) {
        need(40);
        write(`${p.name}  (${p.weeks})`, { font: bold, gap: 0 });
        write(p.what, { indent: 12, color: GRAY, gap: 4 });
      }
    }

    if (e.team.length) {
      heading("Team we would suggest");
      bullets(e.team.map((t) => `${t.count} x ${t.role}: ${t.focus}`));
    }

    heading("Time and effort");
    bullets([`Timeline: ${e.timeline}`, `Effort: ${e.effort}`]);

    if (e.assumptions.length) {
      heading("What we assumed");
      bullets(e.assumptions);
    }
    if (e.risks.length) {
      heading("Things to watch");
      bullets(e.risks);
    }
    if (e.questions.length) {
      heading("Questions that will sharpen this estimate");
      bullets(e.questions);
    }
    heading("Next step");
    write(e.nextStep);
  }

  need(70);
  y -= 14;
  page!.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.6, color: GOLD });
  y -= 18;
  write(`${site.name}  |  ${site.email}  |  ${site.phone}`, { size: 9.5, color: GRAY });

  return doc.save();
}
