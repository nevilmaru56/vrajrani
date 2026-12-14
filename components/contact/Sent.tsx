"use client";

import { useEffect, useRef } from "react";
import CopyButton from "@/components/CopyButton";
import Letter from "@/components/contact/Letter";
import Seal from "@/components/contact/Seal";
import type { LetterData } from "@/components/contact/types";
import type { InquiryState } from "@/lib/inquiry/actions";
import { prefLabel, replyBy, whenText } from "@/lib/inquiry/describe";
import type { SeverityId } from "@/lib/inquiry/options";
import { site } from "@/lib/site";

/* The letter is sealed with our logo and flies off, and the
   confirmation takes its place: reference, a copy by email, and exactly when
   the reply comes, on the visitor's own clock. */
export default function Sent({
  state,
  letter,
  onAgain,
}: {
  state: InquiryState;
  letter: LetterData;
  onAgain: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const ref = state.ref ?? "";
  const kind = state.kind ?? letter.kind;
  const sentAt = state.sentAt ? new Date(state.sentAt) : new Date();
  const severity = (kind === "support" ? letter.support.severity : "") as SeverityId | "";
  const when = whenText(replyBy(sentAt, { kind, severity }), letter.zone, true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => heading.current?.focus({ preventScroll: true }), reduce ? 0 : 2000);
    return () => clearTimeout(t);
  }, []);

  const copy = state.demo
    ? "Demo mode: the emails were printed in the server console. Add RESEND_API_KEY to send them for real."
    : state.emailed
      ? `A copy of your letter is on its way to ${letter.contact.email}.`
      : "Keep the reference, in case you write to us again.";

  const steps: [string, string][] =
    kind === "call"
      ? [
          [`By ${when}`, `We confirm a time for your ${letter.call.type === "whatsapp" ? "WhatsApp call" : prefLabel(letter.call.type).toLowerCase() || "call"}. If none of your times suit us, we suggest the nearest one.`],
          ["At the call", "Thirty minutes with a consultant, free and without obligation."],
          ["After the call", "A short written summary with the next steps we agreed."],
        ]
      : kind === "support"
        ? [
            ...(severity === "down"
              ? ([["Right now", `Call or WhatsApp us on ${site.phone} as well, so we can start sooner.`]] as [string, string][])
              : []),
            [`By ${when}`, `A consultant contacts you${letter.support.pref ? ` by ${letter.support.pref === "whatsapp" ? "WhatsApp" : prefLabel(letter.support.pref).toLowerCase()}` : ""}.`],
            ["Then", "We find the cause, fix it, and tell you in plain words what we changed."],
          ]
        : [
            [`By ${when}`, "A consultant reads your letter and replies personally."],
            ...(state.ai
              ? ([["After that review", "A first estimate with a short PDF proposal: phases, team and timeline."]] as [string, string][])
              : []),
            ["Then", "A free 30-minute call to confirm the scope, followed by a written proposal."],
          ];

  const wa = `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(`Hello Vrajrani Solutions, my reference is ${ref}.`)}`;

  if (!ref) {
    return (
      <div className="sent">
        <div className="sent-copy is-now" role="status">
          <h2 className="font-display text-4xl font-semibold">Thank you.</h2>
          <p className="mt-3 text-ink/75">We will be in touch.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sent">
      <div className="sent-stage" aria-hidden="true">
        <div className="sent-fly">
          <Letter data={letter} dateMs={sentAt.getTime()} sealed={ref} className="sent-letter" />
        </div>
      </div>

      <div className="sent-copy" role="status">
        <Seal reference={ref} className="sent-seal" />
        <h2 ref={heading} tabIndex={-1} className="mt-6 font-display text-[2.6rem] font-semibold leading-none outline-none sm:text-5xl">
          Sealed and sent.
        </h2>
        <p className="mt-5 flex flex-wrap items-center justify-center gap-x-2 text-lg text-ink/80">
          Your reference is <strong className="font-mono text-[17px] tracking-wide text-ink">{ref}</strong>
          <CopyButton value={ref} label="reference" />
        </p>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-7 text-ink/65">{copy}</p>

        <ol className="sent-steps">
          {steps.map(([w, what]) => (
            <li key={w}>
              <span className="sent-when">{w}</span>
              <span className="sent-what">{what}</span>
            </li>
          ))}
        </ol>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a href={wa} className="desk-pill is-dark">
            WhatsApp us with this reference
          </a>
          <button type="button" onClick={onAgain} className="desk-pill">
            Send another request
          </button>
        </div>
      </div>
    </div>
  );
}
