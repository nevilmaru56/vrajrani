"use server";

import { redirect } from "next/navigation";
import { getLead, readToken, saveLead } from "@/lib/server/leads";
import { customerEstimate, ownerEmail, sendMail } from "@/lib/server/mail";
import { buildProposal } from "@/lib/server/proposal";

export async function approveLead(token: string, formData: FormData) {
  const id = readToken(token);
  const lead = id ? await getLead(id) : null;
  if (!lead || lead.status !== "draft" || !lead.estimate) redirect(`/approve/${token}`);

  const note = String(formData.get("note") ?? "").trim().slice(0, 1200);
  const pdf = await buildProposal(lead);
  const mail = customerEstimate(lead, note);
  const ok = await sendMail({
    to: lead.values.email,
    ...mail,
    replyTo: ownerEmail(),
    attachments: [
      { filename: "vrajrani-solutions-estimate.pdf", content: Buffer.from(pdf).toString("base64") },
    ],
  });
  if (ok) {
    lead.status = "sent";
    await saveLead(lead);
  }
  redirect(`/approve/${token}?result=${ok ? "sent" : "failed"}`);
}

export async function discardLead(token: string) {
  const id = readToken(token);
  const lead = id ? await getLead(id) : null;
  if (lead && lead.status === "draft") {
    lead.status = "discarded";
    await saveLead(lead);
  }
  redirect(`/approve/${token}?result=discarded`);
}
