import { hoursText } from "@/lib/office-time";
import { replyWithin } from "@/lib/site";

export const faq: [string, string][] = [
  ["Is the first conversation really free?", "Yes. The first call and the first estimate cost nothing and commit you to nothing."],
  ["How fast will I hear back?", `A consultant replies within ${hoursText(replyWithin.project)}. Support requests are faster: within ${hoursText(replyWithin.support.down)} when work has stopped.`],
  ["Can you sign an NDA before I share details?", "Yes. Tick the NDA box in the form, or ask in your message, and we send one before you share anything confidential."],
  ["Do you work with clients outside India?", "Yes. We work remotely and plan meetings across time zones. This page shows every time on your own clock."],
  ["Can you take over an Odoo system someone else built?", "Yes. We start with a short review of the modules, customizations and data, then suggest what to keep, fix or upgrade."],
  ["What should I prepare for the first call?", "Your goal, the systems you use today, roughly how many people will use the new one, and any deadline. Documents help, but they are not needed."],
  ["What does a project cost?", "It depends on the scope. After the first call you get the scope, timeline and cost in writing, before any work starts."],
];

/* Short answers to what people ask before they write. */
export default function Faq() {
  return (
    <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
      <div>
        <h2 className="font-display text-[2.4rem] font-semibold leading-tight sm:text-5xl">Before you write</h2>
        <p className="mt-4 max-w-sm text-lg leading-8 text-ink/70">
          Short answers to what most people ask first. For anything else, just ask in your message.
        </p>
      </div>
      <div className="faq">
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
