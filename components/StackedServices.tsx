import InquiryLink from "@/components/InquiryLink";
import { serviceForCard } from "@/lib/inquiry/options";
import Rings from "@/components/Rings";
import { FeatherEye, serviceIcons } from "@/components/icons";
import type { Service } from "@/lib/services";


/* Services as cards that pile up as you scroll. Each card sticks a little
   lower than the one before it, so the earlier ones stay visible behind it.
   This is plain CSS (position: sticky), so it costs no JavaScript. On phones
   the cards simply follow each other. */
export default function StackedServices({ services }: { services: Service[] }) {
  return (
    <ol className="mt-14 space-y-6 md:space-y-10">
      {services.map((s, i) => {
        const Icon = serviceIcons[s.icon];
        return (
          <li
            key={s.id}
            style={{ "--i": i } as React.CSSProperties}
            className="md:sticky md:[top:calc(5.75rem+var(--i)*1.15rem)]"
          >
            <article className="grid overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-[0_18px_40px_-24px_rgba(20,24,29,0.45)] md:grid-cols-[1.15fr_0.85fr]">
              <div className="p-8 sm:p-10">
                <h3 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  {s.title}
                </h3>
                <p className="mt-4 max-w-md text-lg leading-8 text-ink/75">
                  {s.line}
                </p>

                  {s.note && (
                  <p className="mt-3 inline-block rounded-full bg-gold-pale px-3 py-1 font-mono text-[12px] text-gold-deep">
                      {s.note}
                  </p>
                )}
                <ul className="mt-6 space-y-3 text-ink/85">
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-3 leading-7">
                      <FeatherEye className="mt-1.5 h-4 w-3 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <InquiryLink
                  prefill={{ service: serviceForCard[s.id] }}
                  className="mt-7 font-mono text-[13px] font-semibold text-royal underline decoration-gold decoration-2 underline-offset-8 hover:text-(--brand-feather)"
                >
                  Ask about this service
                </InquiryLink>
              </div>
              <div
                aria-hidden="true"
                className={`relative isolate hidden min-h-[280px] place-items-center overflow-hidden md:grid ${s.tile}`}
              >
                <Rings className="absolute -right-24 top-1/2 -z-10 size-[520px] -translate-y-1/2 opacity-40" />
                <Icon className="size-28" />
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
