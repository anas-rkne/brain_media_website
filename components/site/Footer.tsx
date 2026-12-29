'use client';

import { usePathname } from 'next/navigation';
import type { Dictionary, Locale } from '@/lib/i18n';
import { localeShort, localizePath } from '@/lib/i18n/config';
import BrainMark from './BrainMark';
import FooterWordmark from './FooterWordmark';
import { ArrowIcon } from './icons';
import styles from './footer.module.css';

/**
 * The closing mark — a single turning rule, the assembled wordmark and a
 * quiet bottom bar. Everything that used to sit between them (the studio
 * cards and the four link columns) is gone, so the footer closes the page
 * in one breath.
 */
export default function Footer({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const footer = dict.footer;
  const pathname = usePathname();
  const path = pathname || `/${locale}`;

  return (
    <footer className={styles.root}>
      <div className={styles.inner}>
        <div className={styles.sep} aria-hidden="true">
          <span className={styles.sepRule} />
          <BrainMark className={styles.sepBrain} />
          <span className={styles.sepRule} />
        </div>

        <FooterWordmark />

        <div className={styles.bas}>
          <div className={styles.basLeft}>
            <span className={styles.rights}>{footer.rights}</span>
            <a className={styles.legalLink} href={`/${locale}/reels`}>
              {footer.reels}
            </a>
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
