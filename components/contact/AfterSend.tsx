import { hoursText } from "@/lib/office-time";
import { replyWithin } from "@/lib/site";

const steps: [string, string][] = [
  ["A copy for you", "Right after you send, you get an email with everything you wrote and your reference number."],
  ["A consultant reads it", `Every message is read by a consultant, who replies personally within ${hoursText(replyWithin.project)}.`],
  ["A first estimate", "For projects, a first estimate follows: phases, team and timeline, in a short PDF proposal."],
  ["A free 30-minute call", "We go through it together and settle the scope, the priorities and the risks."],
  ["A written proposal", "Scope, timeline and cost in writing, before any work starts."],
];

/* The route a message takes after it is sent. */
export default function AfterSend() {
  return (
    <div>
      <h2 className="font-display text-[2.4rem] font-semibold leading-tight sm:text-5xl">What happens after you send</h2>
      <p className="mt-4 max-w-lg text-lg leading-8 text-ink/70">
        No sales script and no waiting in a queue. This is the route every request takes.
      </p>
      <ol className="route mt-10">
        {steps.map(([t, d]) => (
          <li key={t}>
            <h3 className="font-display text-2xl font-semibold leading-snug">{t}</h3>
            <p className="mt-1 max-w-md leading-7 text-ink/70">{d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
