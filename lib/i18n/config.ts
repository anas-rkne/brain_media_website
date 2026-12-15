export const locales = ['en', 'ar'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

export const localeDirection: Record<Locale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  ar: 'rtl',
};

/** Short label used by the language switch. */
export const localeShort: Record<Locale, string> = {
  en: 'EN',
  ar: 'AR',
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/**
 * Swaps the locale segment of a pathname without dropping the rest of the
 * route, so the language switch works on the archive and on every case page.
 */
export function localizePath(pathname: string, locale: Locale): string {
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length > 0 && isLocale(segments[0])) {
    segments[0] = locale;
  } else {
    segments.unshift(locale);
  }

  return `/${segments.join('/')}`;
}
