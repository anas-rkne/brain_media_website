/**
 * Six hairline discipline marks, drawn on the same 48-unit grid.
 * They are deliberately diagrammatic — no filled or dimensional icons — so the
 * scene stays inside the monochrome, one-accent art direction.
 */
export default function DisciplineIcon({ index }: { index: number }) {
  const base = {
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1,
    strokeLinecap: 'square',
    strokeLinejoin: 'miter',
  } as const;

  if (index === 0) {
    return (
      <svg {...base} aria-hidden="true" focusable="false">
        <circle cx="24" cy="24" r="14" />
        <circle cx="24" cy="24" r="6.5" />
        <path d="M24 5.5v5M24 37.5v5M5.5 24h5M37.5 24h5" />
        <rect x="22.8" y="22.8" width="2.4" height="2.4" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (index === 1) {
    return (
      <svg {...base} aria-hidden="true" focusable="false">
        <rect x="8.5" y="8.5" width="23" height="23" />
        <circle cx="31" cy="31" r="10.5" />
        <path d="M31 20.5V8.5M19.5 20.5v11" />
      </svg>
    );
  }

  if (index === 2) {
    return (
      <svg {...base} aria-hidden="true" focusable="false">
        <rect x="6.5" y="9.5" width="35" height="29" />
        <path d="M6.5 16.5h35M11 13h.5M15 13h.5M19 13h.5" />
        <path d="M18.5 16.5v22M6.5 27.5h12" />
      </svg>
    );
  }

  if (index === 3) {
    return (
      <svg {...base} aria-hidden="true" focusable="false">
        <circle cx="13.5" cy="16" r="4" />
        <circle cx="34.5" cy="18.5" r="4" />
        <circle cx="23" cy="34" r="4" />
        <path d="M17.4 17.1l13.2 1M16.2 19.7l4.7 10.5M31.8 22.1l-6.1 8.3" />
      </svg>
    );
  }

  if (index === 4) {
    return (
      <svg {...base} aria-hidden="true" focusable="false">
        <rect x="7.5" y="14.5" width="23" height="20" />
        <circle cx="19" cy="24.5" r="6" />
        <path d="M30.5 20.5l10-4.5v17l-10-4.5" />
        <path d="M11.5 14.5v-3h6v3" />
      </svg>
    );
  }

  return (
    <svg {...base} aria-hidden="true" focusable="false">
      <path d="M7 39.5h34M12 39.5V30M19.5 39.5V25M27 39.5V19M34.5 39.5V13" />
      <path d="M10 22.5l7-5 6.5 3 12.5-9" />
      <path d="M30.5 11.5H36v5.5" />
    </svg>
  );
}
