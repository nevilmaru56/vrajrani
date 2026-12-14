import { getLead, readToken } from "@/lib/server/leads";
import { buildProposal } from "@/lib/server/proposal";

export async function GET(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const id = readToken(token);
  const lead = id ? await getLead(id) : null;
  if (!lead || !lead.estimate) return new Response("Not found", { status: 404 });
  const pdf = await buildProposal(lead);
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="estimate.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
