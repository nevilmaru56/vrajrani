import { generateEstimate, aiConfigured } from "@/lib/server/ai";
import { kvPersistent, kvPop, kvPush } from "@/lib/server/kv";
import { LIMITS, takeAiSlot } from "@/lib/server/limits";
import { approvalEnabled, getLead, makeToken, saveLead } from "@/lib/server/leads";
import { ownerDraft, ownerEmail, sendMail } from "@/lib/server/mail";
import { buildProposal } from "@/lib/server/proposal";
import { site } from "@/lib/site";

const QUEUE = "queue:ai";

const baseUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? site.url;

/* Makes the AI draft for one inquiry and emails it to you for review. */
async function makeDraft(id: string) {
  const lead = await getLead(id);
  if (!lead || lead.status === "draft" || lead.status === "sent") return;
  const estimate = await generateEstimate(lead);
  if (!estimate || !estimate.summary) {
    lead.status = "skipped";
    await saveLead(lead);
    return;
  }
  lead.estimate = estimate;
  lead.status = "draft";
  await saveLead(lead);

  const pdf = await buildProposal(lead);
  const approveUrl =
    approvalEnabled() && kvPersistent
      ? `${baseUrl()}/approve/${makeToken(id)}`
      : null;
  const mail = ownerDraft(lead, approveUrl);
  await sendMail({
    to: ownerEmail(),
    ...mail,
    replyTo: lead.values.email,
    attachments: [
      { filename: `estimate-${lead.values.name.replace(/\W+/g, "-")}.pdf`, content: Buffer.from(pdf).toString("base64") },
    ],
  });
}

/* Called after each inquiry. Either makes the draft now or puts it in the queue. */
export async function handleLead(id: string) {
  if (!aiConfigured()) return;
  try {
    if (await takeAiSlot()) await makeDraft(id);
    else {
      const lead = await getLead(id);
      if (lead) {
        lead.status = "queued";
        await saveLead(lead);
      }
      await kvPush(QUEUE, id);
    }
  } catch (error) {
    console.error("[ai] Draft failed:", error);
  }
}

/* Works through the waiting inquiries, as far as today's budget allows. */
export async function drainQueue() {
  let done = 0;
  while (done < LIMITS.queueBatch) {
    const id = await kvPop(QUEUE);
    if (!id) break;
    if (!(await takeAiSlot())) {
      await kvPush(QUEUE, id);
      break;
    }
    try {
      await makeDraft(id);
    } catch (error) {
      console.error("[ai] Queued draft failed:", error);
    }
    done++;
  }
  return done;
}
