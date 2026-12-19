'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { Dictionary, Locale } from '@/lib/i18n';
import { localeShort, localizePath } from '@/lib/i18n/config';
import { site, whatsappHref } from '@/lib/site';
import {
  InstagramIcon,
  PinterestIcon,
  WhatsAppIcon,
} from '@/components/site/icons';
import styles from './Header.module.css';

type HeaderProps = {
  locale: Locale;
  nav: Dictionary['nav'];
  whatsappMessage: string;
};

/** Width the logo settles at once the bar collapses into its pill. */
const PILL_LOGO_WIDTH = 116;
const DESKTOP_QUERY = '(min-width: 1024px)';

function Arrow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 10 6" fill="none" aria-hidden="true">
      <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function LeadMark() {
  return (
    <svg className={styles.leadMark} viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 0c.42 4.24 3.76 7.58 8 8-4.24.42-7.58 3.76-8 8-.42-4.24-3.76-7.58-8-8 4.24-.42 7.58-3.76 8-8Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LangSwitch({
  locale,
  label,
  switchLabel,
  className,
}: {
  locale: Locale;
  label: string;
  switchLabel: string;
  className?: string;
}) {
  const pathname = usePathname();
  const path = pathname || `/${locale}`;

  return (
    <div className={`${styles.lang} ${className ?? ''}`} role="group" aria-label={label}>
      <a
        className={locale === 'en' ? styles.langActive : styles.langLink}
        href={localizePath(path, 'en')}
        hrefLang="en"
        aria-current={locale === 'en' ? 'true' : undefined}
        aria-label={locale === 'en' ? undefined : switchLabel}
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
        aria-label={locale === 'ar' ? undefined : switchLabel}
      >
        {localeShort.ar}
      </a>
    </div>
  );
}

export default function Header({ locale, nav, whatsappMessage }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false);
  const [mobileSubOpen, setMobileSubOpen] = useState(false);

  const pathname = usePathname();
  const home = `/${locale}`;
  const isHome = pathname === home;
  const isWorkArea = pathname === `${home}/work` || pathname.startsWith(`${home}/work/`);
  const isAbout = pathname === `${home}/about`;
  /* Sections live on the home page; from the archive they have to be reached
     through it, while on the home page a bare hash keeps the smooth scroll. */
  const sectionHref = (hash: string) => (isHome ? hash : `${home}${hash}`);
  const servicesHref = sectionHref('#services');
  const links = [
    { key: 'work', href: `${home}/work`, current: isWorkArea },
    { key: 'about', href: `${home}/about`, current: isAbout },
    { key: 'faq', href: sectionHref('#faq'), current: false },
    { key: 'contact', href: sectionHref('#contact'), current: false },
  ] as const;

  const navRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const subItemRef = useRef<HTMLDivElement>(null);
  const subButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  const hoverTimer = useRef(0);
  const closeTimer = useRef(0);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setMobileSubOpen(false);
  }, []);

  /* Measure the collapsed pill so it always wraps the logo and right cluster
     exactly, whatever the language or viewport. Mirrors the reference nav. */
  const measure = useCallback(() => {
    const nav = navRef.current;
    const bar = barRef.current;
    const right = rightRef.current;
    const logo = logoRef.current;
    if (!nav || !bar || !right || !logo) return;

    const gap = Number.parseFloat(getComputedStyle(bar).columnGap) || 32;
    const desktop = window.matchMedia(DESKTOP_QUERY).matches;
    const edge = desktop ? 26 : 22;
    const tail = 7;
    const pillWidth = Math.ceil(PILL_LOGO_WIDTH + gap + right.offsetWidth + edge + tail + 2);
    const side = (bar.clientWidth - pillWidth) / 2;

    nav.style.setProperty('--pill-w', `${pillWidth}px`);
    nav.style.setProperty('--pill-dl', `${(side + edge).toFixed(1)}px`);
    nav.style.setProperty('--pill-dr', `${-(side + tail).toFixed(1)}px`);

    if (logo.offsetWidth) {
      nav.style.setProperty('--logo-s', (PILL_LOGO_WIDTH / logo.offsetWidth).toFixed(4));
    }
  }, []);

  useEffect(() => {
    /* The collapsed pill is a visual state only: toggle the class on the
       element like the reference does, so scroll never re-renders React. */
    const onScroll = () => {
      navRef.current?.classList.toggle(styles.isPill, window.scrollY > 60);
    };

    measure();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => measure())
        : null;
    if (observer && barRef.current && rightRef.current) {
      observer.observe(barRef.current);
      observer.observe(rightRef.current);
    }

    document.fonts?.ready.then(measure).catch(() => {});

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      observer?.disconnect();
      window.clearTimeout(hoverTimer.current);
      window.clearTimeout(closeTimer.current);
    };
  }, [measure]);

  /* Desktop dropdown: small open delay, forgiving close delay, Escape and
     outside-click dismissal, exactly like the reference header. */
  useEffect(() => {
    if (!subOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSubOpen(false);
        subButtonRef.current?.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (subItemRef.current && !subItemRef.current.contains(event.target as Node)) {
        setSubOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [subOpen]);

  /* Full-screen menu: lock the page, mark the document for the nav backdrop,
     trap focus between the burger and the menu, restore focus on close. */
  useEffect(() => {
    if (!menuOpen) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    root.style.overflow = 'hidden';
    root.classList.add('is-menu');

    const focusTimer = window.setTimeout(() => {
      menuRef.current?.focus({ preventScroll: true });
    }, 300);

    const focusables = () => {
      const nodes: HTMLElement[] = [];
      if (burgerRef.current) nodes.push(burgerRef.current);
      if (menuRef.current) {
        nodes.push(
          ...Array.from(
            menuRef.current.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled])',
            ),
          ),
        );
      }
      return nodes.filter(
        (node) =>
          node.getClientRects().length > 0 &&
          getComputedStyle(node).visibility !== 'hidden',
      );
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
        return;
      }

      if (event.key !== 'Tab') return;

      const nodes = focusables();
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onBreakpoint = () => {
      if (desktop.matches) closeMenu();
    };

    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onBreakpoint);

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) closeMenu();
    };
    window.addEventListener('pageshow', onPageShow);

    return () => {
      root.style.overflow = previousOverflow;
      root.classList.remove('is-menu');
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onBreakpoint);
      window.removeEventListener('pageshow', onPageShow);

      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      } else if (burgerRef.current?.getClientRects().length) {
        burgerRef.current.focus({ preventScroll: true });
      }
    };
  }, [menuOpen, closeMenu]);

  const scheduleOpen = () => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setSubOpen(true), subOpen ? 0 : 110);
  };

  const scheduleClose = () => {
    window.clearTimeout(hoverTimer.current);
    closeTimer.current = window.setTimeout(() => setSubOpen(false), 320);
  };

  return (
    <>
      <header ref={navRef} className={styles.nav}>
        <div ref={barRef} className={styles.bar}>
          <a
            ref={logoRef}
            className={styles.logo}
            href={`/${locale}`}
            aria-label={nav.home}
          >
            <img
              src="/brand/logo-horizontal.svg"
              alt=""
              width={1604}
              height={276}
              decoding="async"
            />
          </a>

          <div ref={rightRef} className={styles.right}>
            <nav className={styles.links} aria-label={nav.primary}>
              <div
                ref={subItemRef}
                className={`${styles.item} ${subOpen ? styles.isOpen : ''}`}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') scheduleOpen();
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === 'mouse') scheduleClose();
                }}
                onBlur={(event) => {
                  if (
                    subItemRef.current &&
                    !subItemRef.current.contains(event.relatedTarget as Node)
                  ) {
                    setSubOpen(false);
                  }
                }}
              >
                <a href={servicesHref} onClick={() => setSubOpen(false)}>
                  {nav.services}
                </a>
                <button
                  ref={subButtonRef}
                  className={styles.subBtn}
                  type="button"
                  aria-expanded={subOpen}
                  aria-controls="header-services"
                  aria-label={nav.servicesMenu}
                  onClick={() => setSubOpen((value) => !value)}
                >
                  <Chevron />
                </button>

                <div className={styles.sub} id="header-services">
                  <div className={styles.subAside}>
                    <p className={styles.subLead}>
                      {nav.servicesLead}
                      <LeadMark />
                    </p>
                    <a
                      className={styles.subAll}
                      href={servicesHref}
                      onClick={() => setSubOpen(false)}
                    >
                      {nav.servicesAll}
                      <Arrow />
                    </a>
                  </div>

                  <div className={styles.subMain}>
                    <ul className={styles.subList}>
                      {nav.serviceItems.map((item, index) => (
                        <li key={item.title}>
                          <a href={servicesHref} onClick={() => setSubOpen(false)}>
                            <span className={styles.subTxt}>
                              <span className={styles.subTitle}>
                                <span className={styles.subIndex} aria-hidden="true">
                                  {String(index + 1).padStart(2, '0')}
                                </span>
                                {item.title}
                              </span>
                              <span className={styles.subDesc}>{item.description}</span>
                            </span>
                            <Arrow className={styles.subGo} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {links.map((link) => (
                <a
                  key={link.key}
                  href={link.href}
                  aria-current={link.current ? 'page' : undefined}
                >
                  {nav[link.key]}
                </a>
              ))}
            </nav>

            <LangSwitch
              className={styles.headLang}
              locale={locale}
              label={nav.language}
              switchLabel={nav.switchTo}
            />

            <a
              className={styles.cta}
              href={whatsappHref(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={nav.whatsappAria}
            >
              <span>{nav.whatsapp}</span>
              <span className={styles.ctaIcon} aria-hidden="true">
                <WhatsAppIcon />
              </span>
            </a>

            <button
              ref={burgerRef}
              className={styles.burger}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? nav.close : nav.menu}
              onClick={() => setMenuOpen((value) => !value)}
            >
              <span>{menuOpen ? nav.close : nav.menu}</span>
              <span className={styles.burgerIco} aria-hidden="true" />
            </button>
          </div>
        </div>

        <span className={styles.noir} aria-hidden="true" />
      </header>

      <div
        ref={menuRef}
        id="mobile-menu"
        className={`${styles.menu} ${menuOpen ? styles.menuOpen : ''}`}
        tabIndex={-1}
        aria-label={nav.menu}
        inert={!menuOpen}
      >
        <ul className={styles.menuLinks}>
          <li>
            <div className={styles.menuRow}>
              <a href={servicesHref} onClick={closeMenu}>
                {nav.services}
              </a>
              <button
                className={styles.menuPlus}
                type="button"
                aria-expanded={mobileSubOpen}
                aria-controls="menu-services"
                aria-label={nav.servicesMenu}
                onClick={() => setMobileSubOpen((value) => !value)}
              />
            </div>

            <ul className={styles.menuSub} id="menu-services" hidden={!mobileSubOpen}>
              {nav.serviceItems.map((item) => (
                <li key={item.title}>
                  <a href={servicesHref} onClick={closeMenu}>
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </li>

          {links.map((link) => (
            <li key={link.key}>
              <a
                href={link.href}
                onClick={closeMenu}
                aria-current={link.current ? 'page' : undefined}
              >
                {nav[link.key]}
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.menuFoot}>
          <div className={styles.menuCall}>
            <p className={styles.menuContact}>
              <span className={styles.menuLabel}>{nav.whatsapp}</span>
              <a href={whatsappHref(whatsappMessage)} target="_blank" rel="noopener noreferrer">
                {site.phone}
              </a>
            </p>
            <a
              className={styles.menuCta}
              href={whatsappHref(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={nav.whatsappAria}
              onClick={closeMenu}
            >
              <span>{nav.whatsapp}</span>
              <span className={styles.ctaIcon} aria-hidden="true">
                <WhatsAppIcon />
              </span>
            </a>
          </div>

          <div className={styles.menuRow}>
            <div className={styles.menuSocials}>
              <a
                className={styles.menuSocial}
                href={site.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon />
                {site.instagram.handle}
              </a>
              <a
                className={styles.menuSocial}
                href={site.pinterest.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <PinterestIcon />
                {site.pinterest.handle}
              </a>
            </div>

            <LangSwitch
              className={styles.menuLang}
              locale={locale}
              label={nav.language}
              switchLabel={nav.switchTo}
            />
          </div>
        </div>
      </div>
    </>
  );
}
