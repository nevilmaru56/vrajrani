"use client";

import { useState } from "react";

const WEEKS_PER_MONTH = 4.33;
const WORKDAY_HOURS = 8;

function Slider({
  id,
  label,
  min,
  max,
  value,
  suffix,
  onChange,
}: {
  id: string;
  label: string;
  min: number;
  max: number;
  value: number;
  suffix: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <span className="font-display text-2xl font-semibold text-royal">
          {value}
          {suffix}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 w-full accent-gold-dark"
      />
    </div>
  );
}

export default function SavingsCalculator() {
  const [people, setPeople] = useState(5);
  const [hours, setHours] = useState(5);
  const [share, setShare] = useState(30);

  const total = people * hours * WEEKS_PER_MONTH;
  const saved = (total * share) / 100;
  const days = saved / WORKDAY_HOURS;

  return (
    <div className="grid overflow-hidden rounded-3xl border border-gold/40 bg-white shadow-sm lg:grid-cols-2">
      <div className="space-y-8 p-8 sm:p-10">
        <Slider
          id="people"
          label="People doing repetitive manual work"
          min={1}
          max={100}
          value={people}
          suffix=""
          onChange={setPeople}
        />
        <Slider
          id="hours"
          label="Hours each person spends per week"
          min={1}
          max={30}
          value={hours}
          suffix=" h"
          onChange={setHours}
        />
        <Slider
          id="share"
          label="Share you expect to automate"
          min={10}
          max={80}
          value={share}
          suffix="%"
          onChange={setShare}
        />
      </div>

      <div className="bg-gradient-to-br from-royal to-forest p-8 text-cream sm:p-10">
        <p className="text-cream/80">You could win back about</p>
        <output
          htmlFor="people hours share"
          className="mt-2 block font-display text-7xl font-semibold leading-none text-gold-light"
        >
          {Math.round(saved)}
          <span className="ml-3 text-3xl text-cream">hours a month</span>
        </output>
        <p className="mt-4 text-lg text-cream/90">
          That is about {days.toFixed(1)} full working days every month, or{" "}
          {Math.round(saved * 12)} hours a year.
        </p>

        <div className="mt-8" aria-hidden="true">
          <div className="h-3 overflow-hidden rounded-full bg-cream/20">
            <div
              className="gold-grad h-full rounded-full transition-[width] duration-300"
              style={{ width: `${share}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-cream/75">
            {Math.round(saved)} of {Math.round(total)} hours of manual work
          </p>
        </div>

        <p className="mt-8 text-sm leading-6 text-cream/75">
          An illustration based on the numbers you enter. Real results depend on
          your processes and how much of the work can be automated.
        </p>
      </div>
    </div>
  );
}
