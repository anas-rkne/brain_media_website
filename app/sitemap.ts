import type { MetadataRoute } from 'next';
import manifest from '@/docs/work/manifest.json';
import { locales } from '@/lib/i18n/config';
import { PRIVACY_LAST_UPDATED_ISO } from '@/lib/privacy-policy';
import { TERMS_LAST_UPDATED_ISO } from '@/lib/terms-conditions';
import { site } from '@/lib/site';

/**
 * Every page is a real URL in both languages: the studio home, the archive,
 * the reel library and one case page per project. `alternates` ties the pairs
 * together so a search engine never has to guess which Arabic page mirrors
 * which English one.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(manifest.generatedAt);
  const privacyLastModified = new Date(PRIVACY_LAST_UPDATED_ISO);
  const termsLastModified = new Date(TERMS_LAST_UPDATED_ISO);
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    entries.push({
      url: `${site.url}/${locale}`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 1,
      alternates: {
        languages: {
          en: `${site.url}/en`,
          ar: `${site.url}/ar`,
          'x-default': `${site.url}/en`,
        },
      },
    });

    entries.push({
      url: `${site.url}/${locale}/work`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
      alternates: {
        languages: {
          en: `${site.url}/en/work`,
          ar: `${site.url}/ar/work`,
          'x-default': `${site.url}/en/work`,
        },
      },
    });

    entries.push({
      url: `${site.url}/${locale}/reels`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: {
        languages: {
          en: `${site.url}/en/reels`,
          ar: `${site.url}/ar/reels`,
          'x-default': `${site.url}/en/reels`,
        },
      },
    });

    entries.push({
      url: `${site.url}/${locale}/about`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: {
        languages: {
          en: `${site.url}/en/about`,
          ar: `${site.url}/ar/about`,
          'x-default': `${site.url}/en/about`,
        },
      },
    });

    entries.push({
      url: `${site.url}/${locale}/privacy`,
      lastModified: privacyLastModified,
      changeFrequency: 'yearly',
      priority: 0.3,
      alternates: {
        languages: {
          en: `${site.url}/en/privacy`,
          ar: `${site.url}/ar/privacy`,
          'x-default': `${site.url}/en/privacy`,
        },
      },
    });

    entries.push({
      url: `${site.url}/${locale}/terms`,
      lastModified: termsLastModified,
      changeFrequency: 'yearly',
      priority: 0.3,
      alternates: {
        languages: {
          en: `${site.url}/en/terms`,
          ar: `${site.url}/ar/terms`,
          'x-default': `${site.url}/en/terms`,
        },
      },
    });

    for (const project of manifest.projects) {
      entries.push({
        url: `${site.url}/${locale}/work/${project.slug}`,
        lastModified,
        changeFrequency: 'yearly',
        priority: 0.7,
        alternates: {
          languages: {
            en: `${site.url}/en/work/${project.slug}`,
            ar: `${site.url}/ar/work/${project.slug}`,
            'x-default': `${site.url}/en/work/${project.slug}`,
          },
        },
      });
    }
  }

  return entries;
}
