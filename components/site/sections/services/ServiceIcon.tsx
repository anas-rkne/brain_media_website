/**
 * The five service marks. Each one is drawn here rather than pulled from an
 * icon set, on the same 24-unit grid and at a single hairline weight, so the
 * row reads as one drafting set rather than five borrowed symbols. They are
 * pure geometry — no pictograms, no rounded app-icon corners.
 */

export type ServiceIconName = 'identity' | 'website' | 'social' | 'lens' | 'growth';

export default function ServiceIcon({ name }: { name: ServiceIconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="26"
      height="26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
    >
      {name === 'identity' && (
        <>
          {/* A mark held inside its frame. */}
          <rect x="3.5" y="3.5" width="17" height="17" />
          <path d="M12 7.5 16.5 12 12 16.5 7.5 12Z" />
        </>
      )}

      {name === 'website' && (
        <>
          {/* Browser frame, then two columns of content below the bar. */}
          <rect x="3.5" y="4.5" width="17" height="15" />
          <path d="M3.5 8.5h17" />
          <path d="M6.5 11.5h4.5v5H6.5ZM13 11.5h4.5v5H13Z" />
        </>
      )}

      {name === 'social' && (
        <>
          {/* A halftone field: eight small dots and one enlarged. */}
          <circle cx="6.5" cy="6.5" r="1.1" />
          <circle cx="12" cy="6.5" r="1.1" />
          <circle cx="17.5" cy="6.5" r="1.1" />
          <circle cx="6.5" cy="12" r="1.1" />
          <circle cx="12" cy="12" r="2.4" />
          <circle cx="17.5" cy="12" r="1.1" />
          <circle cx="6.5" cy="17.5" r="1.1" />
          <circle cx="12" cy="17.5" r="1.1" />
          <circle cx="17.5" cy="17.5" r="1.1" />
        </>
      )}

      {name === 'lens' && (
        <>
          {/* Lens barrel with a four-blade aperture. */}
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
          <path d="M6.4 6.4 9.9 9M17.6 6.4 14.1 9M6.4 17.6 9.9 15M17.6 17.6 14.1 15" />
        </>
      )}

      {name === 'growth' && (
        <>
          {/* Four rising ticks on one baseline, no bars. */}
          <path d="M5 20h14" />
          <path d="M7 16.5v-3M11 16.5v-6M15 16.5v-9M19 16.5v-12" />
        </>
      )}
    </svg>
  );
}
