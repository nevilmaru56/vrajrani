import type { ReactNode } from "react";

type IconProps = { className?: string };

function Svg({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function IconErp({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 3 3 8l9 5 9-5-9-5Z" />
      <path d="m3 13 9 5 9-5" />
      <path d="m3 17.5 9 5 9-5" />
    </Svg>
  );
}

export function IconAi({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <path d="m6.3 6.3 2.4 2.4M15.3 15.3l2.4 2.4M17.7 6.3l-2.4 2.4M8.7 15.3l-2.4 2.4" />
    </Svg>
  );
}

export function IconCode({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" />
    </Svg>
  );
}

export function IconApi({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="5" cy="12" r="2.5" />
      <circle cx="19" cy="5" r="2.5" />
      <circle cx="19" cy="19" r="2.5" />
      <path d="M7.3 11 16.7 6M7.3 13l9.4 5" />
    </Svg>
  );
}

export function IconCap({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 4 2 9l10 5 10-5-10-5Z" />
      <path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" />
    </Svg>
  );
}

export function IconChat({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M20.5 12a8.5 8.5 0 0 1-12.4 7.5L3.5 20.8l1.4-4.4A8.5 8.5 0 1 1 20.5 12Z" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
    </Svg>
  );
}

/* The peacock feather eye from the logo, used as a small recurring motif */
export function FeatherEye({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 32" aria-hidden="true" className={className}>
      <ellipse cx="12" cy="16" rx="11" ry="15" fill="#137c80" />
      <ellipse cx="12" cy="16" rx="7.5" ry="10.5" fill="#c8962e" />
      <ellipse cx="12" cy="16" rx="4" ry="6" fill="#1d2f8f" />
    </svg>
  );
}

export function IconPhone({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="7" y="2.5" width="10" height="19" rx="2.2" />
      <path d="M11 18.5h2" />
    </Svg>
  );
}

export function IconFlow({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="3" y="4" width="6" height="5" rx="1.2" />
      <rect x="15" y="4" width="6" height="5" rx="1.2" />
      <rect x="9" y="15" width="6" height="5" rx="1.2" />
      <path d="M9 6.5h6M6 9v3.5h12V9M12 12.5V15" />
    </Svg>
  );
}

export function IconChart({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 20V4M4 20h16" />
      <path d="M8 16v-4M12 16V8M16 16v-6" />
    </Svg>
  );
}

export function IconPlug({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M9 3v5M15 3v5" />
      <path d="M6 8h12v3a6 6 0 0 1-12 0V8Z" />
      <path d="M12 17v4" />
    </Svg>
  );
}

export const serviceIcons = {
  erp: IconErp,
  ai: IconAi,
  code: IconCode,
  api: IconApi,
  cap: IconCap,
  chat: IconChat,
  phone: IconPhone,
  flow: IconFlow,
  chart: IconChart,
  plug: IconPlug,
} as const;

export type ServiceIconName = keyof typeof serviceIcons;
