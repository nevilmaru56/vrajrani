import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { approveLead, discardLead } from "@/app/approve/actions";
import { describeEngagement, label } from "@/lib/inquiry/options";
import { getLead, readToken } from "@/lib/server/leads";
import { summaryRows } from "@/lib/server/mail";

export const metadata: Metadata = {
  title: "Review estimate",
  robots: { index: false, follow: false },
};

async function Review({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const { token } = await params;
  const { result } = await searchParams;
  const id = readToken(token);
  const lead = id ? await getLead(id) : null;
  if (!lead) notFound();
  const e = lead.estimate;
  const v = lead.values;

  const banner =
    result === "sent"
      ? "Sent. The customer now has the estimate and the PDF."
      : result === "failed"
        ? "The email could not be sent. Check your email settings and try again."
        : result === "discarded"
          ? "Discarded. Nothing was sent to the customer."
          : lead.status === "sent"
            ? "This estimate was already sent."
            : lead.status === "discarded"
              ? "This draft was discarded."
              : "";

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="font-display text-4xl font-semibold">Review estimate</h1>
      <p className="mt-2 text-ink/70">
        {v.name}, {label(v.service)}. Nothing is sent until you press Send.
      </p>
      {banner && (
        <p role="status" className="mt-6 rounded-xl bg-sand p-4 font-semibold">
          {banner}
        </p>
      )}

      <h2 className="mt-10 font-display text-2xl font-semibold">The request</h2>
      <dl className="mt-3 divide-y divide-ink/10 text-sm">
        {summaryRows(lead).map(([k, val]) => (
          <div key={k} className="grid grid-cols-[10rem_1fr] gap-3 py-2">
            <dt className="text-ink/60">{k}</dt>
            <dd>{val}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 whitespace-pre-line rounded-xl bg-white p-4 text-sm">{v.description}</p>
      <p className="mt-3 text-sm text-ink/60">{describeEngagement(v)}</p>

      {e && (
        <>
          <h2 className="mt-10 font-display text-2xl font-semibold">AI draft</h2>
          <p className="mt-3 leading-7">{e.summary}</p>
          <ul className="mt-3 list-disc space-y-1 pl-6">
            {e.phases.map((p) => (
              <li key={p.name}>
                <strong>{p.name}</strong> ({p.weeks}): {p.what}
              </li>
            ))}
          </ul>
          <p className="mt-3">
            <strong>Team:</strong> {e.team.map((t) => `${t.count} x ${t.role}`).join(", ")}
          </p>
          <p>
            <strong>Timeline:</strong> {e.timeline}. <strong>Effort:</strong> {e.effort}.
          </p>
          <p className="mt-3 text-sm">
            <a href={`/approve/${token}/pdf`} className="font-semibold text-royal underline underline-offset-4">
              Open the PDF proposal
            </a>
          </p>
        </>
      )}

      {lead.status === "draft" && (
        <form action={approveLead.bind(null, token)} className="mt-10">
          <label htmlFor="note" className="font-semibold">
            Add a personal line (optional)
          </label>
          <textarea
            id="note"
            name="note"
            rows={4}
            placeholder="For example: I looked at this myself, and I would like to start with a call."
            className="mt-2 w-full rounded-xl border border-ink/20 bg-white px-4 py-3"
          />
          <div className="mt-5 flex flex-wrap gap-4">
            <button className="gold-grad rounded-full px-7 py-3 font-mono font-semibold text-ink">
              Send to {v.name}
            </button>
            <button
              formAction={discardLead.bind(null, token)}
              className="rounded-full border border-ink/30 px-6 py-3 font-semibold"
            >
              Discard
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function Page(props: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-12">Loading</div>}>
      <Review {...props} />
    </Suspense>
  );
}
