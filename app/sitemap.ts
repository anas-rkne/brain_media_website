import type { MetadataRoute } from 'next';
import manifest from '@/docs/work/manifest.json';
import { locales } from '@/lib/i18n/config';
import { site } from '@/lib/site';

/**
 * Every page is a real URL in both languages: the studio home, the archive and
 * one case page per project. `alternates` ties the pairs together so a search
 * engine never has to guess which Arabic page mirrors which English one.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(manifest.generatedAt);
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
