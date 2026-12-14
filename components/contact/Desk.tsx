"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import CallForm from "@/components/contact/CallForm";
import { useNow, useZone } from "@/components/contact/clock";
import Letter from "@/components/contact/Letter";
import ProjectForm from "@/components/contact/ProjectForm";
import Sent from "@/components/contact/Sent";
import SupportForm from "@/components/contact/SupportForm";
import { emptyCall, emptySupport, type CallState, type LetterData, type SupportState } from "@/components/contact/types";
import { emptyContact, type Contact } from "@/components/contact/ui";
import Guide from "@/components/inquiry/Guide";
import { MODE_EVENT, PREFILL_EVENT, readPrefill } from "@/lib/inquiry-bus";
import type { InquiryState } from "@/lib/inquiry/actions";
import { compile, type Answers } from "@/lib/inquiry/guide";
import { currencyFor, emptyValues, kinds, type Currency, type Kind, type Values } from "@/lib/inquiry/options";
import { jumpToId } from "@/lib/scroll";

type Mode = "choose" | "guide" | "form";

function TabIcon({ kind }: { kind: Kind }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="desk-tab-icon">
      {kind === "project" && (
        <>
          <path d="M4 19c3.5-1 4-5.5 8-7s6-4 8-8" />
          <circle cx="4" cy="19" r="1.6" />
          <path d="m16.5 4 3.5 0 0 3.5" />
        </>
      )}
      {kind === "call" && (
        <>
          <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
          <path d="m9.5 14.5 1.8 1.8 3.6-3.6" />
        </>
      )}
      {kind === "support" && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="3.5" />
          <path d="m6 6 3.5 3.5M18 6l-3.5 3.5M6 18l3.5-3.5M18 18l-3.5-3.5" />
        </>
      )}
    </svg>
  );
}

export default function Desk() {
  const zone = useZone();
  const now = useNow();
  const [tab, setTab] = useState<Kind>("project");
  const [mode, setMode] = useState<Mode>("choose");
  const [contact, setContact] = useState<Contact>(emptyContact);
  const [project, setProject] = useState<Values>(emptyValues);
  const [fromGuide, setFromGuide] = useState(false);
  const [guidePreview, setGuidePreview] = useState<Partial<Values> | null>(null);
  const [guideStart, setGuideStart] = useState<Answers>({});
  const [formKey, setFormKey] = useState(0);
  const [currency, setCurrency] = useState<Currency | "">("");
  const [call, setCall] = useState<CallState>(emptyCall);
  const [support, setSupport] = useState<SupportState>(emptySupport);
  const [sent, setSent] = useState<{ state: InquiryState; letter: LetterData } | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const openMode = useCallback((m: string | null) => {
    if (m === "call" || m === "support") setTab(m);
    else if (m === "guide") {
      setTab("project");
      setMode("guide");
    } else if (m === "project" || m === "form") {
      setTab("project");
      setMode("form");
    }
  }, []);

  // Answers can arrive in the address (from a button on another page), or as an
  // event from a button on this page.
  useEffect(() => {
    const apply = (detail: Partial<Values>) => {
      setProject({ ...emptyValues, ...detail, kind: "project" });
      setFromGuide(false);
      setFormKey((k) => k + 1);
      setTab("project");
      setMode("form");
    };
    const onPrefill = (e: Event) => apply((e as CustomEvent<Partial<Values>>).detail ?? {});
    const onMode = (e: Event) => openMode((e as CustomEvent<string>).detail);
    window.addEventListener(PREFILL_EVENT, onPrefill);
    window.addEventListener(MODE_EVENT, onMode);
    // The address is one more source of these events.
    const fromUrl = readPrefill(window.location.search);
    const mode = new URLSearchParams(window.location.search).get("mode");
    if (fromUrl) window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: fromUrl }));
    else if (mode) window.dispatchEvent(new CustomEvent(MODE_EVENT, { detail: mode }));
    return () => {
      window.removeEventListener(PREFILL_EVENT, onPrefill);
      window.removeEventListener(MODE_EVENT, onMode);
    };
  }, [openMode]);

  const setC = useCallback((k: keyof Contact, v: string) => setContact((p) => ({ ...p, [k]: v })), []);
  const setP = useCallback(<K extends keyof Values>(k: K, v: Values[K]) => setProject((p) => ({ ...p, [k]: v })), []);
  const toggleP = useCallback(
    (k: "extras" | "expertise", v: string) =>
      setProject((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] })),
    [],
  );
  const setCallField = useCallback(<K extends keyof CallState>(k: K, v: CallState[K]) => setCall((p) => ({ ...p, [k]: v })), []);
  const setSupportField = useCallback(<K extends keyof SupportState>(k: K, v: SupportState[K]) => setSupport((p) => ({ ...p, [k]: v })), []);
  const onGuideChange = useCallback((a: Answers) => setGuidePreview(a.area ? compile(a) : null), []);

  const letter: LetterData = {
    kind: tab,
    contact,
    project: tab === "project" && mode === "guide" ? { ...(guidePreview ?? {}) } : mode === "choose" ? {} : project,
    call,
    support,
    zone,
  };
  // The guide collects name and email too; show them in the letter as they come.
  if (tab === "project" && mode === "guide" && guidePreview) {
    letter.contact = {
      name: guidePreview.name || contact.name,
      email: guidePreview.email || contact.email,
      phone: guidePreview.phone || contact.phone,
      company: guidePreview.company || contact.company,
    };
  }

  const latest = useRef<LetterData>(letter);
  useEffect(() => {
    latest.current = letter;
  });
  const onSent = useCallback((state: InquiryState) => {
    setSent({ state, letter: latest.current });
    requestAnimationFrame(() => jumpToId("inquiry"));
  }, []);

  function again() {
    setSent(null);
    setProject(emptyValues);
    setCall(emptyCall);
    setSupport(emptySupport);
    setGuidePreview(null);
    setFromGuide(false);
    setMode("choose");
    setFormKey((k) => k + 1);
  }

  function startGuide() {
    setGuideStart({
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      company: contact.company,
      industry: project.industry,
      sector: project.sector,
    });
    setGuidePreview(null);
    setMode("guide");
  }

  function guideDone(answers: Partial<Values>) {
    setContact({
      name: answers.name ?? contact.name,
      email: answers.email ?? contact.email,
      phone: answers.phone ?? contact.phone,
      company: answers.company ?? contact.company,
    });
    setProject({ ...emptyValues, ...answers, kind: "project" });
    setFromGuide(true);
    setFormKey((k) => k + 1);
    setMode("form");
  }

  function onTabKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const n = kinds.length;
    const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    setTab(kinds[to].id);
    tabs.current[to]?.focus();
  }

  const cur = currency || currencyFor(zone);
  const preview: ReactNode = (
    <details className="desk-preview lg:hidden">
      <summary>Preview the letter we will receive</summary>
      <Letter data={letter} dateMs={now} />
    </details>
  );

  if (sent) {
    return (
      <div className="desk is-sent">
        <Sent state={sent.state} letter={sent.letter} onAgain={again} />
      </div>
    );
  }

  return (
    <div className="desk">
      <div role="tablist" aria-label="What would you like to do?" className="desk-tabs">
        {kinds.map((k, i) => (
          <button
            key={k.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${k.id}`}
            aria-selected={tab === k.id}
            aria-controls="desk-panel"
            tabIndex={tab === k.id ? 0 : -1}
            onClick={() => setTab(k.id)}
            onKeyDown={(e) => onTabKey(e, i)}
            className="desk-tab"
          >
            <TabIcon kind={k.id} />
            <span className="desk-tab-text">
              <span className="desk-tab-label">{k.label}</span>
              <span className="desk-tab-hint">{k.hint}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="desk-body">
        <div role="tabpanel" id="desk-panel" aria-labelledby={`tab-${tab}`} className="desk-main">
          {tab === "project" && mode === "choose" && (
            <div className="swap">
              <h2 className="font-display text-[2rem] font-semibold leading-tight sm:text-4xl">How would you like to start?</h2>
              <p className="mt-3 max-w-xl leading-7 text-ink/70">
                Both ways end with the same short brief, which you check before it is sent.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <button type="button" onClick={startGuide} className="desk-door is-guide">
                  <span className="desk-door-title">Guide me</span>
                  <span className="desk-door-text">A few short questions, one at a time. We write the brief for you.</span>
                  <span className="desk-door-meta">About two minutes</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFromGuide(false);
                    setMode("form");
                  }}
                  className="desk-door"
                >
                  <span className="desk-door-title">I know what I need</span>
                  <span className="desk-door-text">Go straight to the brief and fill it in yourself.</span>
                  <span className="desk-door-meta">About three minutes</span>
                </button>
              </div>
            </div>
          )}

          {tab === "project" && mode === "guide" && (
            <Guide initial={guideStart} onChange={onGuideChange} onCancel={() => setMode("choose")} onDone={guideDone} />
          )}

          {tab === "project" && mode === "form" && (
            <ProjectForm
              key={`p${formKey}`}
              v={project}
              set={setP}
              toggle={toggleP}
              c={contact}
              setC={setC}
              zone={zone}
              currency={cur}
              setCurrency={setCurrency}
              fromGuide={fromGuide}
              onGuide={startGuide}
              onSent={onSent}
              preview={preview}
            />
          )}

          {tab === "call" && (
            <CallForm key={`c${formKey}`} s={call} set={setCallField} c={contact} setC={setC} zone={zone} now={now} onSent={onSent} preview={preview} />
          )}

          {tab === "support" && (
            <SupportForm key={`s${formKey}`} s={support} set={setSupportField} c={contact} setC={setC} zone={zone} now={now} onSent={onSent} preview={preview} />
          )}
        </div>

        <aside className="desk-night" aria-label="Preview of your letter">
          <div className="desk-night-inner">
            <p className="desk-night-label">
              {tab === "project" && mode === "guide" ? "Your letter writes itself as you answer" : "What we will receive"}
            </p>
            <Letter data={letter} dateMs={now} />
          </div>
        </aside>
      </div>
    </div>
  );
}
