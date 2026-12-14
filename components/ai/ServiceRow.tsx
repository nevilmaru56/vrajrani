import Link from "next/link";
import CopyButton from "@/components/CopyButton";
import type { AiService } from "@/lib/ai-services";
import { inquiryHref } from "@/lib/inquiry-bus";
import { site } from "@/lib/site";

const KEEP = /^(Odoo|AI|CRM|HR|WhatsApp)\b/;
const inSentence = (t: string) => (KEEP.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));

/* One AI service: a line you can scan, and the full picture when you open it. */
export default function ServiceRow({ s }: { s: AiService }) {
  return (
    <details id={`svc-${s.id}`} name="ai-service" className="ai-svc">
      <summary>
        <span className="ai-svc-head">
          <h3 className="ai-svc-title">{s.title}</h3>
          <span className="ai-svc-short">{s.short}</span>
        </span>
        <span className="ai-svc-plus" aria-hidden="true" />
      </summary>
      <div className="ai-svc-body">
        <p className="ai-svc-what">{s.what}</p>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div>
            <h4 className="ai-h4">How it works</h4>
            <ol className="ai-how">
              {s.how.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
          </div>
          <div>
            {s.example && (
              <div className="ai-example mb-6">
                <h4 className="ai-h4">For example</h4>
                <p>{s.example}</p>
              </div>
            )}
            <h4 className="ai-h4">You get</h4>
            <ul className="ai-get">
              {s.get.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>
        </div>
        {s.examples && (
          <div className="mt-8">
            <h4 className="ai-h4">{s.examples.length === 3 ? "Three examples" : "Examples"}</h4>
            <ul className="ai-examples">
              {s.examples.map((e) => (
                <li key={e.title}>
                  <p className="ai-examples-title">{e.title}</p>
                  <p className="ai-examples-text">{e.text}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="ai-svc-foot">
          <div>
            <h4 className="ai-h4">Works with</h4>
            <ul className="ai-chips">
              {s.with.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
          <p className="ai-first">{s.first}</p>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={inquiryHref({ service: s.id, description: `I am interested in: ${s.title}.` })} className="ai-ask">
            Ask about {inSentence(s.title)}
          </Link>
          <span className="flex items-center gap-1 font-mono text-[13px] text-ink/65">
            Link to this service
            <CopyButton value={`${site.url}/ai#svc-${s.id}`} label={`link to ${s.title}`} />
          </span>
        </div>
      </div>
    </details>
  );
}
