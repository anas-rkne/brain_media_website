'use client';

import { Fragment, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { Dictionary, Locale } from '@/lib/i18n';
import { localeShort, localizePath } from '@/lib/i18n/config';
import { site, whatsappHref } from '@/lib/site';
import Shape from './Shapes';
import type { ShapeName } from './Shapes';
import BrainMark from './BrainMark';
import FooterWordmark from './FooterWordmark';
import { ArrowIcon } from './icons';
import styles from './footer.module.css';

/**
 * The closing map of the page. It follows the reference footer's shape — a
 * rule of turning shapes, three studio tracks, four columns, the giant
 * wordmark and a quiet bottom bar — and fills it with our own content.
 * Only real anchors appear here: no page that does not exist yet.
 */

const SHAPE_TONE: Record<ShapeName, string> = {
  sceau: '#eeeeee',
  fleur: '#f7dc72',
  etoile: '#f0c519',
  trefle: 'rgba(238, 238, 238, 0.55)',
};

const SERVICE_SHAPES: ShapeName[] = ['etoile', 'sceau', 'fleur', 'trefle', 'etoile'];

/** `HH:MM` in the city's zone; Latin digits so the column stays aligned. */
function readClock(timeZone: string) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone,
    }).format(new Date());
  } catch {
    return '';
  }
}

function useClocks(locations: Dictionary['footer']['locations']) {
  const [times, setTimes] = useState<string[]>(() => locations.map(() => ''));

  useEffect(() => {
    const tick = () => setTimes(locations.map((place) => readClock(place.timeZone)));
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
  }, [locations]);

  return times;
}

export default function Footer({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const footer = dict.footer;
  const times = useClocks(footer.locations);

  const pathname = usePathname();
  const home = `/${locale}`;
  const isHome = pathname === home;

  /* Section hashes belong to the home page. On the archive and the case pages
     they have to travel back through it; "Work" goes to the archive itself. */
  const resolveHref = (href: string) => {
    if (href.startsWith('/')) return `/${locale}${href}`;
    if (isHome || href === '#top') return href;
    if (href === '#work') return `${home}/work`;
    return `${home}${href}`;
  };
  const path = pathname || home;

  return (
    <footer className={styles.root}>
      <div className={styles.inner}>
        <div className={styles.sep} aria-hidden="true">
          <span className={styles.sepRule} />
          <BrainMark className={styles.sepBrain} />
          <span className={styles.sepRule} />
        </div>

        <p className={styles.studioLabel}>{footer.studioLabel}</p>

        <nav className={styles.cards} aria-label={footer.studioListLabel}>
          {footer.studio.map((card, index) => (
            <Fragment key={card.label}>
              {index > 0 && (
                <span className={styles.plus} aria-hidden="true">
                  +
                </span>
              )}
              <a className={styles.card} href={resolveHref(card.href)}>
                <span className={styles.cardTop}>
                  {index === 0 ? (
                    <img
                      className={styles.cardLogo}
                      src="/brand/logo-horizontal.svg"
                      alt=""
                      width={168}
                      height={29}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span />
                  )}
                  <span className={styles.cardLabel}>{card.label}</span>
                </span>
                <span className={styles.cardText}>{card.text}</span>
                <span className={styles.cardCta}>
                  <span className={styles.cardCtaText}>{card.cta}</span>
                  <ArrowIcon className={styles.cardArrow} />
                </span>
              </a>
            </Fragment>
          ))}
        </nav>

        <div className={styles.cols}>
          <nav className={styles.column} aria-label={footer.servicesLabel}>
            <p className={styles.colLabel}>{footer.servicesLabel}</p>
            <ul className={styles.list}>
              {footer.services.map((service, index) => {
                const shape = SERVICE_SHAPES[index % SERVICE_SHAPES.length];
                return (
                  <li key={service}>
                    <a className={styles.colLink} href={resolveHref('#services')}>
                      <Shape
                        name={shape}
                        className={styles.serviceIcon}
                        style={{ color: SHAPE_TONE[shape] }}
                      />
                      <span>{service}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <nav className={styles.column} aria-label={footer.exploreLabel}>
            <p className={styles.colLabel}>{footer.exploreLabel}</p>
            <ul className={styles.list}>
              {footer.explore.map((item) => (
                <li key={item.href}>
                  <a className={styles.colLink} href={resolveHref(item.href)}>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.column}>
            <p className={styles.colLabel}>{footer.locationsLabel}</p>
            <ul className={styles.list}>
              {footer.locations.map((place, index) => (
                <li key={place.city} className={styles.location}>
                  <span>{place.city}</span>
                  <span className={styles.clock} dir="ltr" aria-hidden="true">
                    {times[index] || '--:--'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.column}>
            <p className={styles.colLabel}>{footer.contactLabel}</p>
            <ul className={styles.list}>
              <li>
                <a
                  className={styles.colLink}
                  href={whatsappHref(footer.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{footer.whatsapp}</span>
                </a>
              </li>
              <li>
                <a
                  className={styles.colLink}
                  href={site.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{footer.instagram}</span>
                </a>
              </li>
              <li>
                <a
                  className={styles.colLink}
                  href={site.pinterest.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{footer.pinterest}</span>
                </a>
              </li>
              <li>
                <a className={styles.colLink} href={`mailto:${site.email}`}>
                  <span className={styles.contactValue} dir="ltr">
                    {site.email}
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <FooterWordmark />

        <div className={styles.bas}>
          <div className={styles.basLeft}>
            <span className={styles.rights}>{footer.rights}</span>
            <a className={styles.legalLink} href={`/${locale}/privacy`}>
              {footer.privacy}
            </a>
            <a className={styles.legalLink} href={`/${locale}/terms`}>
              {footer.terms}
            </a>
            <div className={styles.lang} role="group" aria-label={dict.nav.language}>
              <a
                className={locale === 'en' ? styles.langActive : styles.langLink}
                href={localizePath(path, 'en')}
                hrefLang="en"
                aria-current={locale === 'en' ? 'true' : undefined}
                aria-label={locale === 'en' ? undefined : dict.nav.switchTo}
              >
                {localeShort.en}
              </a>
              <span className={styles.langSlash} aria-hidden="true">
                /
              </span>
              <a
                className={locale === 'ar' ? styles.langActive : styles.langLink}
                href={localizePath(path, 'ar')}
                hrefLang="ar"
                aria-current={locale === 'ar' ? 'true' : undefined}
                aria-label={locale === 'ar' ? undefined : dict.nav.switchTo}
              >
                {localeShort.ar}
              </a>
            </div>
          </div>

          <div className={styles.basRight}>
            <span className={styles.colophon}>{footer.colophon}</span>
            <a className={styles.toTop} href="#top">
              {footer.backToTop}
              <ArrowIcon className={styles.toTopArrow} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
