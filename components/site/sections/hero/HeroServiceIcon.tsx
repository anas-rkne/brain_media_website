import type { ReactNode } from 'react';

/**
 * Line icons for the hero services marquee. Drawn on the same 24px grid and
 * 1.5px stroke as the rest of the site icons, so the ticker reads as part of
 * the identity rather than a borrowed icon set.
 */
const icons: Record<string, ReactNode> = {
  strategy: (
    <>
      <circle cx="12" cy="12" r="7.4" />
      <circle cx="12" cy="12" r="2.4" />
      <path d="M12 2.2v3M12 18.8v3M2.2 12h3M18.8 12h3" />
    </>
  ),
  naming: (
    <>
      <path d="M20.2 13.1 13 20.3a1.8 1.8 0 0 1-2.5 0L3.7 13.5a1.8 1.8 0 0 1-.5-1.3V5.2a1.7 1.7 0 0 1 1.7-1.7h7c.5 0 1 .2 1.3.5l7 7a1.8 1.8 0 0 1 0 2.1Z" />
      <circle cx="8.2" cy="8.2" r="1.7" />
    </>
  ),
  identity: (
    <>
      <path d="M4.4 11.8a7.6 7.6 0 0 1 15.2 0c0 2.2-.4 4.4-1.1 6.4" />
      <path d="M7.3 12a4.7 4.7 0 0 1 9.4 0c0 1.8-.3 3.5-.9 5.2" />
      <path d="M10.2 12.2a1.8 1.8 0 0 1 3.6 0c0 1.4-.2 2.8-.6 4.1" />
    </>
  ),
  guidelines: (
    <>
      <path d="M4.6 5.2a1.6 1.6 0 0 1 1.6-1.6h11.6a1.6 1.6 0 0 1 1.6 1.6v13a2.4 2.4 0 0 0-2.4 2.4H6.2a1.6 1.6 0 0 1-1.6-1.6Z" />
      <path d="M4.6 18.6a1.8 1.8 0 0 1 1.8-1.8h10.6" />
      <path d="M8.4 7.4h6.6M8.4 10.6h6.6M8.4 13.8h4" />
    </>
  ),
  'web-planning': (
    <>
      <rect x="9" y="3.2" width="6" height="4.4" rx="1.2" />
      <path d="M12 7.6v3.6" />
      <path d="M5.5 16.4v-3.2a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v3.2" />
      <path d="M12 11.2v5.2" />
      <rect x="3" y="16.4" width="5" height="4.4" rx="1.2" />
      <rect x="9.5" y="16.4" width="5" height="4.4" rx="1.2" />
      <rect x="16" y="16.4" width="5" height="4.4" rx="1.2" />
    </>
  ),
  'web-design': (
    <>
      <rect x="3" y="4.2" width="18" height="15.6" rx="2.2" />
      <path d="M3 8.6h18" />
      <path d="M6.2 6.4h.01M8.9 6.4h.01M11.6 6.4h.01" />
      <path d="M6.4 11.4h5.8v5.8H6.4z" />
      <path d="M15 11.4h2.8M15 14.2h2.8M15 17h1.8" />
    </>
  ),
  development: (
    <>
      <path d="M8.4 8.2 4.2 12l4.2 3.8M15.6 8.2 19.8 12l-4.2 3.8" />
      <path d="M13.4 5.4l-2.8 13.2" />
    </>
  ),
  maintenance: (
    <path d="M14.7 5.2a4.8 4.8 0 0 0-6 6L3.9 16a2.1 2.1 0 0 0 0 3l1.1 1.1a2.1 2.1 0 0 0 3 0l4.8-4.8a4.8 4.8 0 0 0 6-6l-3 3-2.6-.7-.7-2.6Z" />
  ),
  'content-plan': (
    <>
      <rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2" />
      <path d="M3.4 9.8h17.2M8 3.4v4M16 3.4v4" />
      <path d="M7.6 13h2.2M11 13h2.2M14.4 13h2.2M7.6 16.4h2.2M11 16.4h2.2" />
    </>
  ),
  'social-design': (
    <>
      <rect x="3.4" y="3.8" width="17.2" height="16.4" rx="2.4" />
      <path d="M3.4 14.6 8.2 9.8l4 4 2.6-2.6 5.8 5.8" />
      <path d="M7 18.2h6.4" />
      <path
        d="M16.6 8.3c-.8-.9-2.2 0-1.6.9.4.6 1.6 1.4 1.6 1.4s1.2-.8 1.6-1.4c.6-.9-.8-1.8-1.6-.9Z"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  publishing: (
    <>
      <path d="M20.8 3.2 3.4 10.4l6.2 2.4 2.4 6.2Z" />
      <path d="M20.8 3.2 9.6 12.8" />
    </>
  ),
  community: (
    <>
      <circle cx="9.4" cy="8.4" r="3.2" />
      <path d="M3.6 19.4a5.8 5.8 0 0 1 11.6 0" />
      <path d="M15.8 5.5a3.2 3.2 0 0 1 0 5.9" />
      <path d="M17.2 13.9a5.8 5.8 0 0 1 3.2 5.5" />
    </>
  ),
  photography: (
    <>
      <path d="M3.2 8.6a2 2 0 0 1 2-2h2.1l1.5-2.2h6.4l1.5 2.2h2.1a2 2 0 0 1 2 2v8.4a2 2 0 0 1-2 2H5.2a2 2 0 0 1-2-2Z" />
      <circle cx="12" cy="12.8" r="3.6" />
      <path d="M17.6 9.4h.01" />
    </>
  ),
  film: (
    <>
      <rect x="2.8" y="4.2" width="18.4" height="15.6" rx="2.2" />
      <path d="M7.4 4.2v15.6M16.6 4.2v15.6" />
      <path d="M2.8 9.2h4.6M2.8 14.8h4.6M16.6 9.2h4.6M16.6 14.8h4.6" />
    </>
  ),
  'art-direction': (
    <>
      <path d="M3.6 8.4V6a2.4 2.4 0 0 1 2.4-2.4h2.4M15.6 3.6H18a2.4 2.4 0 0 1 2.4 2.4v2.4M20.4 15.6V18a2.4 2.4 0 0 1-2.4 2.4h-2.4M8.4 20.4H6a2.4 2.4 0 0 1-2.4-2.4v-2.4" />
      <path d="M7.2 12s1.9-3.1 4.8-3.1S16.8 12 16.8 12s-1.9 3.1-4.8 3.1S7.2 12 7.2 12Z" />
      <circle cx="12" cy="12" r="1.5" />
    </>
  ),
  editing: (
    <>
      <circle cx="6.3" cy="6.6" r="2.5" />
      <circle cx="6.3" cy="17.4" r="2.5" />
      <path d="M8.5 8.3 20 17.9M8.5 15.7 20 6.1" />
    </>
  ),
  'campaign-planning': (
    <>
      <rect x="3.2" y="3.6" width="6.4" height="5.2" rx="1.3" />
      <rect x="14.4" y="3.6" width="6.4" height="5.2" rx="1.3" />
      <path d="M6.4 8.8v3.4h11.2V8.8" />
      <path d="M12 12.2v3.4" />
      <rect x="8.8" y="15.6" width="6.4" height="5.2" rx="1.3" />
    </>
  ),
  campaigns: (
    <>
      <path d="M3.8 10v3.8a1.8 1.8 0 0 0 1.8 1.8h1.9l8.5 4.1V3.9L7.5 8H5.6a1.8 1.8 0 0 0-1.8 1.8Z" />
      <path d="M7.5 15.6v3.2a1.7 1.7 0 0 0 1.7 1.7h1.2" />
      <path d="M18.4 9.2a4 4 0 0 1 0 5.4" />
    </>
  ),
  'media-buying': (
    <>
      <rect x="2.8" y="6.2" width="18.4" height="11.6" rx="2" />
      <circle cx="12" cy="12" r="2.8" />
      <path d="M6.1 9.4h.01M17.9 14.6h.01" />
    </>
  ),
  reporting: (
    <>
      <path d="M6.2 3.6h7.6l5.2 5.2v11a1.6 1.6 0 0 1-1.6 1.6H6.2a1.6 1.6 0 0 1-1.6-1.6V5.2a1.6 1.6 0 0 1 1.6-1.6Z" />
      <path d="M13.6 3.6v5.4H19" />
      <path d="M8 16.8v-2.6M11.3 16.8v-5M14.6 16.8v-3.6" />
    </>
  ),
};

export default function HeroServiceIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {icons[name] ?? <circle cx="12" cy="12" r="2.2" />}
    </svg>
  );
}
