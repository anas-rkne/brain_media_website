'use client';

import {
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import type { Dictionary } from '@/lib/i18n';
import { whatsappHref } from '@/lib/site';
import { WhatsAppIcon } from '@/components/site/icons';
import styles from './packages.module.css';

/* ------------------------------------------------------------------ */
/* Line icon set — 24px, 1.5px stroke, drawn inline. Each feature row  */
/* gets the icon that matches its content, the way the reference card  */
/* varies its icons row by row.                                        */
/* ------------------------------------------------------------------ */

const ICONS = {
  pages: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M9 8h6M9 12h6M9 16h4" />
    </>
  ),
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18h1.2a1.8 1.8 0 0 0 0-3.6h-.9a1.5 1.5 0 0 1 0-3h3.2A5.5 5.5 0 0 0 21 8.9C21 5.6 17 3 12 3Z" />
      <circle cx="7.5" cy="10" r="1" />
      <circle cx="10" cy="6.5" r="1" />
      <circle cx="14.5" cy="6.5" r="1" />
    </>
  ),
  type: (
    <>
      <path d="M4 6h7M7.5 6v12" />
      <path d="M13 10h7M16.5 10v8" />
    </>
  ),
  pattern: (
    <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
  ),
  sparkle: (
    <>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
      <path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" />
    </>
  ),
  mockup: (
    <>
      <path d="m12 3 8 4-8 4-8-4 8-4Z" />
      <path d="m4 12 8 4 8-4" />
      <path d="m4 16 8 4 8-4" />
    </>
  ),
  box: (
    <>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
      <path d="M4 7.5 12 12l8-4.5M12 12v9" />
    </>
  ),
  print: (
    <>
      <path d="M7 8V4h10v4" />
      <rect x="4" y="8" width="16" height="8" rx="2" />
      <path d="M7 12h10v8H7z" />
    </>
  ),
  payment: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18M7 15h3" />
    </>
  ),
  cart: (
    <>
      <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20 7H6" />
      <circle cx="9" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </>
  ),
  devices: (
    <>
      <rect x="3" y="5" width="13" height="10" rx="2" />
      <path d="M8 19h5" />
      <rect x="17" y="9" width="4" height="10" rx="1" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  pen: (
    <>
      <path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
      <path d="m14 7 3 3" />
    </>
  ),
  layout: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M9 9v11" />
    </>
  ),
  megaphone: (
    <>
      <path d="m4 10 12-5v14L4 14v-4Z" />
      <path d="M16 9a3 3 0 0 1 0 6M6 14v4a2 2 0 0 0 2 2h1" />
    </>
  ),
  logo: (
    <>
      <path d="M12 3 21 12l-9 9-9-9 9-9Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  social: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="5" />
      <circle cx="12" cy="12" r="3.5" />
      <circle cx="17" cy="7" r="1" />
    </>
  ),
  highlight: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  story: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M10 18h4" />
    </>
  ),
  reel: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m10 9 5 3-5 3V9Z" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  frames: (
    <>
      <rect x="3" y="5" width="8" height="6" rx="1" />
      <rect x="13" y="5" width="8" height="6" rx="1" />
      <rect x="3" y="13" width="8" height="6" rx="1" />
      <rect x="13" y="13" width="8" height="6" rx="1" />
    </>
  ),
  edit: (
    <>
      <path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h7M15 18h5" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="8" cy="12" r="2" />
      <circle cx="13" cy="18" r="2" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </>
  ),
  photo: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9" r="1.5" />
      <path d="m4 18 5-5 4 4 3-3 4 4" />
    </>
  ),
  gif: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M8 9H6v6h2v-2H7M11 9v6M14 15V9h2a2 2 0 0 1 0 4h-2" />
    </>
  ),
  film: (
    <>
      <rect x="3" y="8" width="18" height="12" rx="2" />
      <path d="m3 8 2-4h18l-2 4M7 4 5 8M12 4l-2 4M17 4l-2 4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

type IconName = keyof typeof ICONS;

/** Icons follow the approved bullet order; presentation only, no copy change. */
const CARD_ICONS: Record<string, readonly IconName[]> = {
  store: ['pages', 'palette', 'layout', 'payment', 'devices', 'globe'],
  'custom-site': [
    'pages',
    'pen',
    'layout',
    'cart',
    'megaphone',
    'payment',
    'devices',
    'globe',
  ],
  'identity-essential': [
    'logo',
    'palette',
    'type',
    'pattern',
    'sparkle',
    'mockup',
    'box',
  ],
  'identity-full': [
    'logo',
    'sparkle',
    'palette',
    'pattern',
    'mockup',
    'box',
    'social',
    'highlight',
    'story',
    'print',
  ],
  'video-starter': ['reel', 'camera', 'frames', 'edit', 'photo'],
  'video-growth': ['reel', 'camera', 'gif', 'frames', 'edit', 'megaphone'],
  'video-premium': [
    'film',
    'reel',
    'camera',
    'gif',
    'frames',
    'edit',
    'megaphone',
  ],
  'digital-starter': ['frames', 'reel', 'story', 'calendar', 'social', 'megaphone'],
  'digital-professional': ['frames', 'reel', 'story', 'calendar', 'social', 'megaphone'],
};

function PackageIcon({ name }: { name: IconName }) {
  return (
    <svg
      className={styles.featureIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      className={styles.arrow}
      viewBox="0 0 14 14"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3.4 10.6 10.6 3.4M5.1 3.4h5.5v5.5" />
    </svg>
  );
}

/**
 * §09 — four tracks, nine packages. The approved copy, prices-free, is
 * untouched; the card takes the reference's anatomy: name, micro-label,
 * big value, rule, icon rows, optional notes, handwritten signature and a
 * booking CTA.
 */
/* Display order for the packages section: Brand Identity (identity) first,
   then Web Development (websites), Social Media Content (video), then
   Digital Marketing & Management (digital). The dictionaries keep their
   original authoring order. */
const GROUP_ORDER = ['identity', 'websites', 'video', 'digital'] as const;
const orderOf = (id: string) => {
  const index = GROUP_ORDER.indexOf(id as (typeof GROUP_ORDER)[number]);
  return index === -1 ? GROUP_ORDER.length : index;
};

export default function PackagesSection({ dict }: { dict: Dictionary }) {
  const pkg = dict.packages;
  const groups = [...pkg.groups].sort(
    (a, b) => orderOf(a.id) - orderOf(b.id),
  );
  const [activeId, setActiveId] = useState(groups[0].id);
  const rootRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIndex = Math.max(
    0,
    groups.findIndex((group) => group.id === activeId),
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;

    event.preventDefault();

    if (event.key === 'Home') {
      setActiveId(groups[0].id);
      tabRefs.current[0]?.focus();
      return;
    }

    if (event.key === 'End') {
      const last = groups.length - 1;
      setActiveId(groups[last].id);
      tabRefs.current[last]?.focus();
      return;
    }

    const rtl =
      rootRef.current !== null &&
      getComputedStyle(rootRef.current).direction === 'rtl';
    const forward = event.key === 'ArrowRight' ? !rtl : rtl;
    const next =
      (activeIndex + (forward ? 1 : -1) + groups.length) %
      groups.length;

    setActiveId(groups[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      ref={rootRef}
      id="packages"
      className={styles.root}
      aria-labelledby="packages-title"
    >
      <div className={styles.inner}>
        <header className={styles.head}>
          <p className={styles.eyebrow} data-reveal="up">
            <span className={styles.eyebrowDot} aria-hidden="true" />
            {pkg.eyebrow}
          </p>
          <h2 id="packages-title" className={styles.title} data-reveal="up">
            <span className={styles.titleLead}>{pkg.titleLead}</span>{' '}
            <span className={styles.accent}>{pkg.titleAccent}</span>
          </h2>
          <p className={styles.aside} data-reveal="up">
            {pkg.aside}
          </p>
        </header>

        <div
          className={styles.tabs}
          role="tablist"
          aria-label={pkg.tablistLabel}
          onKeyDown={handleKeyDown}
        >
          {groups.map((group, index) => {
            const selected = group.id === activeId;

            return (
              <button
                key={group.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`packages-tab-${group.id}`}
                aria-selected={selected}
                aria-controls={`packages-panel-${group.id}`}
                tabIndex={selected ? 0 : -1}
                className={styles.tab}
                data-selected={selected ? 'true' : undefined}
                onClick={() => setActiveId(group.id)}
              >
                {group.label}
              </button>
            );
          })}
        </div>

        {groups.map((group) => {
          const selected = group.id === activeId;

          return (
            <div
              key={group.id}
              id={`packages-panel-${group.id}`}
              role="tabpanel"
              aria-labelledby={`packages-tab-${group.id}`}
              hidden={!selected}
              tabIndex={0}
              className={styles.panel}
            >
              <p className={styles.groupIntro}>{group.intro}</p>

              <div className={styles.grid}>
                {group.cards.map((card) => {
                  const icons = CARD_ICONS[card.id] ?? [];

                  return (
                    <article
                      key={card.id}
                      className={styles.card}
                      data-recommended={
                        card.recommended ? 'true' : undefined
                      }
                    >
                      {card.recommended ? (
                        <span className={styles.badge}>
                          {pkg.recommendedLabel}
                        </span>
                      ) : null}

                      <h3 className={styles.name}>{card.name}</h3>

                      <p className={styles.kicker}>
                        <span className={styles.kickerNumber}>
                          {card.number}
                        </span>
                        <span className={styles.kickerLine} aria-hidden="true" />
                        <span>{group.label}</span>
                      </p>

                      <p className={styles.focal}>
                        <span className={styles.value}>{card.value}</span>
                        <span className={styles.unit}>{card.unit}</span>
                      </p>

                      {card.note ? (
                        <p className={styles.note}>{card.note}</p>
                      ) : null}

                      <hr className={styles.rule} />

                      <ul className={styles.list}>
                        {card.items.map((item, index) => (
                          <li key={item} className={styles.listItem}>
                            <PackageIcon name={icons[index] ?? 'sparkle'} />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      {card.notes && card.notes.length > 0 ? (
                        <div className={styles.notes}>
                          <p className={styles.notesLabel}>{pkg.notesLabel}</p>
                          <ul className={styles.notesList}>
                            {card.notes.map((note) => (
                              <li key={note} className={styles.notesItem}>
                                {note}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      <div className={styles.bottom}>
                        <div className={styles.taglineWrap}>
                          <p className={styles.tagline}>{card.tagline}</p>
                          <svg
                            className={styles.taglineRule}
                            viewBox="0 0 120 8"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                          >
                            <path d="M1 5.2c18-4.1 33 2.6 52 .3 14-1.7 23-4.6 39-2.9 9 .9 17 2.4 27 1.2" />
                          </svg>
                        </div>

                        <a
                          className={styles.cta}
                          href={whatsappHref(
                            pkg.whatsappMessage.replace(
                              '{package}',
                              card.name,
                            ),
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${pkg.cta} — ${card.name}`}
                        >
                          <span>{pkg.cta}</span>
                          <ArrowIcon />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className={styles.helper}>
          <div className={styles.helperCopy}>
            <p className={styles.helperTitle}>{pkg.helperTitle}</p>
            <p className={styles.helperText}>{pkg.helperText}</p>
          </div>

          <a
            className={styles.helperCta}
            href={whatsappHref(pkg.helperMessage)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon className={styles.helperIcon} />
            <span>{pkg.helperCta}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
