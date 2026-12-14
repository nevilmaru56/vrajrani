"use client";

import { useState } from "react";
import ButtonLink from "@/components/ButtonLink";

const steps = [
  {
    title: "Discover",
    happens:
      "Workshops and interviews to understand your processes, systems and goals.",
    receive: "A written summary of your requirements and priorities.",
    need: "Time with the people who do the work, plus access to your current tools and sample data.",
  },
  {
    title: "Design",
    happens:
      "We turn the requirements into a scope, key screens and a milestone plan.",
    receive: "A proposal with scope, timeline and cost.",
    need: "Decisions on priorities and sign-off on the plan.",
  },
  {
    title: "Build",
    happens:
      "We develop and configure in short cycles, with a demo at the end of each one.",
    receive: "Working software to review every cycle.",
    need: "Feedback after each demo, from real users where possible.",
  },
  {
    title: "Launch",
    happens:
      "We migrate your data, test with your team, train users and go live.",
    receive: "A live system, trained users and handover documents.",
    need: "People for testing and a go-live date everyone agrees on.",
  },
  {
    title: "Support",
    happens:
      "We watch the system after launch, fix issues and add improvements as you grow.",
    receive: "A support channel and a list of improvements to prioritise.",
    need: "Reports of problems and ideas as your team uses the system.",
  },
];

export default function ProcessStepper() {
  const [active, setActive] = useState(0);
  const step = steps[active];
  const last = active === steps.length - 1;

  return (
    <div className="mt-14 grid gap-8 lg:grid-cols-[300px_1fr]">
      <ol className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-current={i === active ? "step" : undefined}
              className={`flex w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left transition-colors ${
                i === active
                  ? "border-gold-dark bg-white shadow-sm"
                  : "border-transparent hover:bg-white/60"
              }`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full font-display text-xl font-semibold ${
                  i <= active
                    ? "gold-grad text-ink"
                    : "border border-gold-deep text-gold-deep"
                }`}
              >
                {i + 1}
              </span>
              <span className="whitespace-nowrap font-display text-2xl font-semibold">
                {s.title}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="rounded-3xl border border-gold/40 bg-white p-8 shadow-sm sm:p-10">
        <div className="h-1.5 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
          <div
            className="gold-grad h-full rounded-full transition-[width] duration-500"
            style={{ width: `${((active + 1) / steps.length) * 100}%` }}
          />
        </div>

        <div key={active} className="swap">
          <h3 className="mt-8 font-display text-4xl font-semibold">
            {step.title}
          </h3>
          <dl className="mt-6 space-y-6">
            <div>
              <dt className="font-semibold text-gold-deep">What happens</dt>
              <dd className="mt-1 leading-7 text-ink/80">{step.happens}</dd>
            </div>
            <div>
              <dt className="font-semibold text-gold-deep">What you receive</dt>
              <dd className="mt-1 leading-7 text-ink/80">{step.receive}</dd>
            </div>
            <div>
              <dt className="font-semibold text-gold-deep">
                What we need from you
              </dt>
              <dd className="mt-1 leading-7 text-ink/80">{step.need}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setActive((a) => Math.max(0, a - 1))}
            disabled={active === 0}
            className="rounded-full border border-ink/30 px-6 py-2.5 font-semibold transition-colors hover:bg-ink/5 disabled:opacity-40"
          >
            Previous
          </button>
          {last ? (
            <ButtonLink href="/contact">Start your project</ButtonLink>
          ) : (
            <button
              type="button"
              onClick={() => setActive((a) => a + 1)}
              className="rounded-full bg-royal px-6 py-2.5 font-semibold text-cream transition-colors hover:bg-royal-deep"
            >
              Next stage
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
