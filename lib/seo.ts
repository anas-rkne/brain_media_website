import type { Locale } from './i18n/config';
import { site } from './site';

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/** Locale-aware social card used as the default image across the site. */
export function defaultOgImage(locale: Locale) {
  return {
    url: `/og/og-${locale}.png`,
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    type: 'image/png',
    alt:
      locale === 'ar'
        ? 'برين ميديا — شريك واحد. رحلة علامة متكاملة.'
        : 'Brain Media — One partner. A complete brand journey.',
  };
}

/**
 * Organization + WebSite structured data. Mounted once in the root locale
 * layout so every page tells search engines who the studio is and which
 * profiles belong to it.
 */
export function siteJsonLd() {
  const orgId = `${site.url}/#organization`;
  const siteId = `${site.url}/#website`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: site.name,
        alternateName: 'برين ميديا',
        url: `${site.url}/`,
        logo: {
          '@type': 'ImageObject',
          '@id': `${site.url}/#logo`,
          url: `${site.url}/icons/icon-512.png`,
          contentUrl: `${site.url}/icons/icon-512.png`,
          width: 512,
          height: 512,
          caption: site.name,
        },
        image: { '@id': `${site.url}/#logo` },
        email: site.email,
        telephone: site.phone,
        sameAs: [site.instagram.url, site.pinterest.url],
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: site.phone,
            email: site.email,
            contactType: 'customer service',
            availableLanguage: ['English', 'Arabic'],
            areaServed: 'AE',
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': siteId,
        url: `${site.url}/`,
        name: site.name,
        alternateName: 'برين ميديا',
        inLanguage: ['en', 'ar'],
        publisher: { '@id': orgId },
      },
    ],
  };
}
