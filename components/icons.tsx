/**
 * Volber icon set. 24px grid, 1.6 stroke, round caps: one family for the
 * services, the tab bar and the small UI marks. Decorative by default.
 */
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconDisplay = (p: IconProps) => (
  <Base {...p}>
    <rect x="6" y="2.5" width="12" height="19" rx="3" />
    <path d="M10.5 5h3" />
    <path d="m9 11 2.5 2 3.5-4.5" />
  </Base>
);

export const IconBattery = (p: IconProps) => (
  <Base {...p}>
    <rect x="2.5" y="7" width="17" height="10" rx="2.6" />
    <path d="M21.5 10.5v3" />
    <path d="m11.5 9-2 3.2h3l-2 3" />
  </Base>
);

export const IconPort = (p: IconProps) => (
  <Base {...p}>
    <rect x="6.5" y="9" width="11" height="6" rx="3" />
    <path d="M9.5 12h5" />
    <path d="M12 2.5V6M12 18v3.5" />
  </Base>
);

export const IconCamera = (p: IconProps) => (
  <Base {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="9" cy="9" r="2.6" />
    <circle cx="9" cy="16" r="1.8" />
    <circle cx="16" cy="9" r="1.2" />
  </Base>
);

export const IconBackGlass = (p: IconProps) => (
  <Base {...p}>
    <rect x="6" y="2.5" width="12" height="19" rx="3" />
    <path d="m6.8 14.5 4-3 2.2 2 4.2-3.5" />
    <path d="m11 21.3 1.5-3.8 2 1.2" />
  </Base>
);

export const IconDiagnostic = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 12h3.5l2-5 3.5 10 2.5-6.5 1.5 1.5H21" />
  </Base>
);

export const IconShield = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 2.8 4.5 5.6v5.8c0 4.6 3.2 8.3 7.5 9.8 4.3-1.5 7.5-5.2 7.5-9.8V5.6Z" />
    <path d="m8.8 12 2.2 2.2 4.3-4.4" />
  </Base>
);

export const IconClock = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Base>
);

export const IconTag = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 12.2V4.5A1.5 1.5 0 0 1 4.5 3h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-7.1 7.1a1.5 1.5 0 0 1-2.1 0Z" />
    <circle cx="8" cy="8" r="1.4" />
  </Base>
);

export const IconSearch = (p: IconProps) => (
  <Base {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.6-3.6" />
  </Base>
);

export const IconArrow = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Base>
);

export const IconChevron = (p: IconProps) => (
  <Base {...p}>
    <path d="m9 6 6 6-6 6" />
  </Base>
);

export const IconCheck = (p: IconProps) => (
  <Base strokeWidth={2.4} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Base>
);

export const IconHome = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 10.5 12 3.5l8.5 7" />
    <path d="M5.5 9v10.5a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9" />
    <path d="M10 20.5v-5.5h4v5.5" />
  </Base>
);

export const IconGrid = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
  </Base>
);

export const IconWrench = (p: IconProps) => (
  <Base {...p}>
    <path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 6.6-6.6" />
    <path d="M14.7 6.3 9.4 1.9a4.5 4.5 0 0 0-6 6l4.4 5.3" />
    <path d="m4 20 5.5-5.5" />
  </Base>
);

export const IconBag = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 8h14l-1 12.5H6Z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </Base>
);

export const IconChat = (p: IconProps) => (
  <Base {...p}>
    <path d="M20.5 11.5c0 4.4-3.8 8-8.5 8-1.2 0-2.4-.2-3.4-.6L3.5 20.5l1.4-4.1a7.6 7.6 0 0 1-1.4-4.9c0-4.4 3.8-8 8.5-8s8.5 3.6 8.5 8Z" />
  </Base>
);

export const IconWater = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.2s6 6.2 6 10.8a6 6 0 0 1-12 0C6 9.4 12 3.2 12 3.2Z" />
  </Base>
);

export const IconSpeaker = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z" />
    <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" />
  </Base>
);

export const IconSparkle = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.5 13.8 10l6.7 2-6.7 2L12 20.5 10.2 14l-6.7-2 6.7-2Z" />
  </Base>
);

export const SERVICE_ICONS: Record<string, (p: IconProps) => React.ReactElement> = {
  display: IconDisplay,
  baterie: IconBattery,
  "port-incarcare": IconPort,
  "camera-spate": IconCamera,
  "sticla-spate": IconBackGlass,
  diagnostic: IconDiagnostic,
  folie: IconShield,
  husa: IconBag,
  cablu: IconPort,
  incarcator: IconBattery,
};
