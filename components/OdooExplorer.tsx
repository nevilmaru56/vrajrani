"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useOpenInquiry } from "@/lib/use-open-inquiry";
import { FeatherEye } from "@/components/icons";
import { odooApps } from "@/lib/odoo-apps";

export default function OdooExplorer() {
  const openInquiry = useOpenInquiry();
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const app = odooApps[active];
  const isSelected = selected.includes(app.name);

  function toggle(name: string) {
    setSelected((s) =>
      s.includes(name) ? s.filter((x) => x !== name) : [...s, name],
    );
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const last = odooApps.length - 1;
    let next = i;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      next = i === last ? 0 : i + 1;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      next = i === 0 ? last : i - 1;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = last;
    } else {
      return;
    }
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }



  return (
    <div>
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <div
          role="tablist"
          aria-label="Odoo apps"
          aria-orientation="vertical"
          className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {odooApps.map((a, i) => (
            <button
              key={a.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${a.id}`}
              aria-selected={i === active}
              aria-controls={`panel-${a.id}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`flex items-center justify-between gap-3 whitespace-nowrap rounded-full px-5 py-3 text-left text-sm font-semibold transition-colors lg:rounded-xl ${
                i === active
                  ? "gold-grad text-ink"
                  : "border border-ink/15 bg-white text-ink/80 hover:border-gold-dark"
              }`}
            >
              {a.name}
              {selected.includes(a.name) && (
                <span
                  aria-label="in your list"
                  className="size-2 rounded-full bg-royal"
                />
              )}
            </button>
          ))}
        </div>

        <div
          key={app.id}
          role="tabpanel"
          id={`panel-${app.id}`}
          aria-labelledby={`tab-${app.id}`}
          tabIndex={0}
          className="swap min-h-[420px] rounded-3xl border border-gold/40 bg-white p-8 shadow-sm sm:p-10"
        >
          <h3 className="font-display text-4xl font-semibold">{app.name}</h3>
          <p className="mt-3 max-w-xl text-lg leading-8 text-ink/75">
            {app.summary}
          </p>

          <h4 className="mt-8 font-semibold text-gold-deep">What we set up</h4>
          <ul className="mt-4 space-y-3">
            {app.setup.map((item) => (
              <li key={item} className="flex gap-3 leading-7">
                <FeatherEye className="mt-1.5 h-4 w-3 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className="mt-8 rounded-r-xl border-l-4 border-gold bg-sand/60 p-4 leading-7">
            {app.outcome}
          </p>

          <button
            type="button"
            onClick={() => toggle(app.name)}
            aria-pressed={isSelected}
            className={`mt-8 rounded-full px-6 py-2.5 font-semibold transition-colors ${
              isSelected
                ? "bg-royal text-cream hover:bg-royal-deep"
                : "border border-royal text-royal hover:bg-royal/5"
            }`}
          >
            {isSelected ? "Added to my list" : "Add to my list"}
          </button>
        </div>
      </div>

      <div
        aria-live="polite"
        className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-gold/40 bg-white p-5 sm:p-6"
      >
        {selected.length === 0 ? (
          <p className="text-stone">
            Add the apps you are interested in and send us a ready-made
            enquiry.
          </p>
        ) : (
          <>
            <p className="font-semibold">Your list:</p>
            {selected.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => toggle(name)}
                aria-label={`Remove ${name} from your list`}
                className="rounded-full bg-gold-pale px-4 py-1.5 text-sm font-semibold transition-colors hover:bg-gold-light"
              >
                {name} <span aria-hidden="true">×</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                openInquiry({
                  service: "odoo-consulting",
                  description: `I need help with: Odoo consulting and fit analysis.\nOdoo apps I am interested in: ${selected.join(", ")}.`,
                })
              }
              className="ml-auto inline-flex items-center justify-center whitespace-nowrap rounded-full bg-royal px-5 py-2 font-mono text-[13px] font-semibold text-cream transition hover:bg-royal-deep"
            >
              Discuss my list
            </button>
          </>
        )}
      </div>
    </div>
  );
}
