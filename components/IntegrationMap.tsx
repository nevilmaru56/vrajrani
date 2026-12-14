"use client";

import { useState } from "react";
import type { KeyboardEvent } from "react";
import { FeatherEye } from "@/components/icons";

const nodes = [
  {
    id: "website",
    label: "Website",
    x: 320,
    y: 60,
    text: "Orders and enquiries from your website create records in the ERP, and stock levels flow back to the shop.",
  },
  {
    id: "app",
    label: "Mobile app",
    x: 519,
    y: 135,
    text: "Your app reads and writes the same customer, order and stock data that the office uses.",
  },
  {
    id: "payments",
    label: "Payments",
    x: 519,
    y: 285,
    text: "Online payments are matched to invoices automatically, so your accounts always show what has been paid.",
  },
  {
    id: "shipping",
    label: "Shipping",
    x: 320,
    y: 360,
    text: "Delivery orders can produce labels and tracking, and shipment status returns to the order.",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    x: 121,
    y: 285,
    text: "We can send order and appointment updates to customers, and link conversations to the right record.",
  },
  {
    id: "tools",
    label: "Your tools",
    x: 121,
    y: 135,
    text: "Anything with an API can be connected: accounting add-ons, HR systems, spreadsheets and your own software.",
  },
];

export default function IntegrationMap() {
  const [activeId, setActiveId] = useState("website");
  const active = nodes.find((n) => n.id === activeId) ?? nodes[0];

  function onKey(e: KeyboardEvent<SVGGElement>, id: string) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setActiveId(id);
    }
  }

  return (
    <div className="grid items-center gap-14 lg:grid-cols-2">
      <div>
        <h2 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
          One system, connected to everything else
        </h2>
        <p className="mt-5 max-w-xl text-lg leading-8 text-ink/75">
          A business rarely runs on a single tool. We link your ERP with the
          website, apps and services around it, so information is entered once
          and stays correct everywhere.
        </p>

        <div
          aria-live="polite"
          className="swap mt-8 rounded-2xl border border-gold/40 bg-cream/60 p-6"
          key={active.id}
        >
          <div className="flex items-center gap-3">
            <FeatherEye className="h-6 w-4" />
            <h3 className="font-display text-2xl font-semibold">
              {active.label}
            </h3>
          </div>
          <p className="mt-3 leading-7 text-ink/80">{active.text}</p>
        </div>
        <p className="mt-4 text-sm text-stone">
          Select any point on the diagram to see what flows through it.
        </p>
      </div>

      <div className="rounded-3xl border border-gold/40 bg-sand/60 p-4 sm:p-8">
        <svg
          viewBox="0 0 640 420"
          role="group"
          aria-label="Integration diagram. An ERP core connected to a website, mobile app, payments, shipping, WhatsApp and other tools."
          className="h-auto w-full"
        >
          {nodes.map((n) => {
            const on = n.id === activeId;
            return (
              <line
                key={n.id}
                x1={320}
                y1={210}
                x2={n.x}
                y2={n.y}
                className="flow"
                stroke={on ? "#c8962e" : "#137c80"}
                strokeOpacity={on ? 1 : 0.45}
                strokeWidth={on ? 2.5 : 1.5}
                strokeLinecap="round"
              />
            );
          })}

          <circle cx={320} cy={210} r={76} fill="none" stroke="#c8962e" strokeOpacity={0.4} />
          <circle cx={320} cy={210} r={62} fill="#1d2f8f" stroke="#c8962e" strokeWidth={2.5} />
          <text
            x={320}
            y={212}
            textAnchor="middle"
            className="fill-cream font-display text-3xl font-semibold"
          >
            ERP
          </text>
          <text x={320} y={234} textAnchor="middle" className="fill-gold-light text-xs">
            core
          </text>

          {nodes.map((n) => {
            const on = n.id === activeId;
            return (
              <g
                key={n.id}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={n.label}
                onClick={() => setActiveId(n.id)}
                onMouseEnter={() => setActiveId(n.id)}
                onKeyDown={(e) => onKey(e, n.id)}
                className="cursor-pointer"
              >
                <rect
                  x={n.x - 60}
                  y={n.y - 21}
                  width={120}
                  height={42}
                  rx={21}
                  fill={on ? "#f6e7bf" : "#ffffff"}
                  stroke={on ? "#c8962e" : "#137c80"}
                  strokeWidth={on ? 2.5 : 1.5}
                />
                <text
                  x={n.x}
                  y={n.y + 5}
                  textAnchor="middle"
                  className="fill-ink text-[13px] font-semibold"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
