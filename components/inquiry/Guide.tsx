"use client";

import { useEffect, useRef, useState } from "react";
import {
  categories,
  compile,
  stepsFor,
  type Answers,
  type Step,
} from "@/lib/inquiry/guide";
import type { Values } from "@/lib/inquiry/options";

const inputClass =
  "mt-2 w-full rounded-xl border border-ink/15 bg-[#fffaf0] px-4 py-3 text-base text-ink placeholder:text-ink/35 focus:border-gold-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/45";

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function Guide({
  onDone,
  onCancel,
  initial,
  onChange,
}: {
  onDone: (values: Partial<Values>) => void;
  onCancel: () => void;
  // Answers we already know, such as the name typed in another tab.
  initial?: Answers;
  // Called with every change, so the letter can write itself as you answer.
  onChange?: (answers: Answers) => void;
}) {
  const [answers, setAnswers] = useState<Answers>(initial ?? {});
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    onChange?.(answers);
  }, [answers, onChange]);

  const steps = stepsFor(answers);
  const step = steps[Math.min(index, steps.length - 1)];

  // Move focus to the new question, for keyboard and screen reader users.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus();
  }, [index]);

  function next(updated: Answers) {
    setError("");
    const list = stepsFor(updated);
    if (index + 1 >= list.length) {
      onDone(compile(updated));
    } else {
      setIndex(index + 1);
    }
  }

  function chooseOne(id: string) {
    const updated = { ...answers, [step.id]: id };
    setAnswers(updated);
    next(updated);
  }

  function toggle(id: string) {
    const cur = (answers[step.id] as string[] | undefined) ?? [];
    setAnswers({
      ...answers,
      [step.id]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    });
    setError("");
  }

  function continueMulti() {
    const cur = (answers[step.id] as string[] | undefined) ?? [];
    if (!step.optional && cur.length === 0) {
      setError("Choose at least one option to continue.");
      return;
    }
    next(answers);
  }

  function continueFields() {
    for (const f of step.fields ?? []) {
      const v = String(answers[f.id] ?? "").trim();
      if (f.required && !v) {
        setError(`Please fill in: ${f.label}.`);
        return;
      }
      if (f.type === "email" && v && !emailOk(v)) {
        setError("Enter a valid email address.");
        return;
      }
    }
    next(answers);
  }

  function back() {
    setError("");
    if (index === 0) onCancel();
    else setIndex(index - 1);
  }

  return (
    <div className="swap">
      <ol
        aria-label="Progress"
        className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[12px]"
      >
        {categories.map((c, i) => (
          <li
            key={c}
            aria-current={i === step.category ? "step" : undefined}
            className={
              i === step.category
                ? "border-b-2 border-gold pb-1 font-semibold text-ink"
                : i < step.category
                  ? "pb-1 text-(--brand-feather)"
                  : "pb-1 text-ink/65"
            }
          >
            {c}
          </li>
        ))}
      </ol>

      <h3
        ref={heading}
        tabIndex={-1}
        className="mt-8 font-display text-3xl font-semibold leading-tight outline-none sm:text-4xl"
      >
        {step.title}
      </h3>
      {step.hint && <p className="mt-2 text-ink/70">{step.hint}</p>}

      <div className="mt-7">
        <StepBody
          step={step}
          answers={answers}
          setAnswers={setAnswers}
          onSingle={chooseOne}
          onToggle={toggle}
        />
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-red-800">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={back}
          className="rounded-full border border-ink/30 px-6 py-2.5 font-semibold transition-colors hover:bg-ink/5"
        >
          {index === 0 ? "Cancel" : "Back"}
        </button>
        {step.kind === "multi" && (
          <button
            type="button"
            onClick={continueMulti}
            className="rounded-full bg-royal px-6 py-2.5 font-semibold text-cream transition-colors hover:bg-royal-deep"
          >
            {step.optional && !((answers[step.id] as string[] | undefined)?.length) ? "Skip" : "Continue"}
          </button>
        )}
        {step.kind === "text" && (
          <button
            type="button"
            onClick={() => next(answers)}
            className="rounded-full bg-royal px-6 py-2.5 font-semibold text-cream transition-colors hover:bg-royal-deep"
          >
            {String(answers[step.id] ?? "").trim() ? "Continue" : "Skip"}
          </button>
        )}
        {step.kind === "fields" && (
          <button
            type="button"
            onClick={continueFields}
            className="gold-grad rounded-full px-7 py-2.5 font-semibold text-ink transition hover:brightness-110"
          >
            Fill in my form
          </button>
        )}
        <span className="ml-auto font-mono text-[12px] text-ink/65">
          Step {Math.min(index + 1, steps.length)} of {steps.length}
        </span>
      </div>
    </div>
  );
}

function StepBody({
  step,
  answers,
  setAnswers,
  onSingle,
  onToggle,
}: {
  step: Step;
  answers: Answers;
  setAnswers: (a: Answers) => void;
  onSingle: (id: string) => void;
  onToggle: (id: string) => void;
}) {
  if (step.kind === "single") {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {step.options?.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => onSingle(o.id)}
            className={`rounded-2xl border p-5 text-left transition-colors hover:border-gold-dark hover:bg-cream/60 ${
              answers[step.id] === o.id
                ? "border-gold-dark bg-cream/60"
                : "border-ink/15"
            }`}
          >
            <span className="block font-semibold">{o.label}</span>
            {o.hint && (
              <span className="mt-1 block text-sm leading-6 text-ink/70">
                {o.hint}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }

  if (step.kind === "multi") {
    const cur = (answers[step.id] as string[] | undefined) ?? [];
    return (
      <div className="flex flex-wrap gap-3" role="group" aria-label={step.title}>
        {step.options?.map((o) => {
          const on = cur.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(o.id)}
              className={`rounded-full border px-5 py-2.5 text-left transition-colors ${
                on
                  ? "border-royal bg-royal text-cream"
                  : "border-ink/25 hover:border-gold-dark hover:bg-cream/60"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    );
  }

  if (step.kind === "text") {
    return (
      <label className="block">
        <span className="sr-only">{step.title}</span>
        <textarea
          rows={4}
          value={String(answers[step.id] ?? "")}
          onChange={(e) => setAnswers({ ...answers, [step.id]: e.target.value })}
          className={inputClass}
        />
      </label>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {step.fields?.map((f) => (
        <label key={f.id} className="block">
          <span className="font-medium">
            {f.label}
            {f.required && <span aria-hidden="true"> *</span>}
          </span>
          {f.type === "select" ? (
            <select
              value={String(answers[f.id] ?? "")}
              onChange={(e) => setAnswers({ ...answers, [f.id]: e.target.value })}
              className={inputClass}
            >
              <option value="">Choose one</option>
              {f.options?.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={f.type}
              autoComplete={f.autoComplete}
              value={String(answers[f.id] ?? "")}
              onChange={(e) => setAnswers({ ...answers, [f.id]: e.target.value })}
              className={inputClass}
            />
          )}
        </label>
      ))}
    </div>
  );
}
