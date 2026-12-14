import Link from "next/link";
import InquiryLink from "@/components/InquiryLink";
import { serviceForCard } from "@/lib/inquiry/options";
import SpotlightCard from "@/components/SpotlightCard";
import { FeatherEye, serviceIcons } from "@/components/icons";
import type { Service } from "@/lib/services";


export default function ServiceCard({ service }: { service: Service }) {
  const Icon = serviceIcons[service.icon];
  return (
    <SpotlightCard className="h-full rounded-3xl border border-ink/10 bg-cream/60 p-8 transition-colors hover:border-gold-dark">
      <span
        className={`grid size-12 place-items-center rounded-xl ${service.tile}`}
      >
        <Icon className="size-6" />
      </span>
      <h3 className="mt-5 font-display text-2xl font-semibold">
        {service.title}
      </h3>
      <p className="mt-3 leading-7 text-ink/75">{service.line}</p>
      {service.note && (
        <p className="mt-3 inline-block rounded-full bg-gold-pale px-3 py-1 font-mono text-[12px] text-gold-deep">
          {service.note}
        </p>
      )}
      <ul className="mt-5 space-y-3 text-ink/85">
        {service.points.map((p) => (
          <li key={p} className="flex gap-3 leading-7">
            <FeatherEye className="mt-1.5 h-4 w-3 shrink-0" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col items-start gap-3">
        {service.more && (
          <Link
            href={service.more.href}
            className="font-mono text-[13px] font-semibold text-royal underline decoration-gold decoration-2 underline-offset-8 hover:text-(--brand-feather)"
          >
            {service.more.label}
          </Link>
        )}
        <InquiryLink
          prefill={{ service: serviceForCard[service.id] }}
          className="font-mono text-[13px] font-semibold text-royal underline decoration-gold decoration-2 underline-offset-8 hover:text-(--brand-feather)"
        >
          Ask about this service
        </InquiryLink>
      </div>
    </SpotlightCard>
  );
}
