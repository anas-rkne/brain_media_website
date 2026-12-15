import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import WorkArchive from '@/components/site/archive/WorkArchive';
import { getDictionary } from '@/lib/i18n';
import { isLocale } from '@/lib/i18n/config';
import { site } from '@/lib/site';
import {
  WORK_ARCHIVE,
  WORK_FILTERS,
  WORK_TOTAL,
  toWorkCard,
} from '@/lib/work-archive';

type LocaleParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = getDictionary(locale).workArchive;
  const path = `/${locale}/work`;
  const cover = WORK_ARCHIVE[0].cover;

  return {
    metadataBase: new URL(site.url),
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: {
      canonical: path,
      languages: {
        en: '/en/work',
        ar: '/ar/work',
        'x-default': '/en/work',
      },
    },
    openGraph: {
      type: 'website',
      url: path,
      siteName: site.name,
      locale: locale === 'ar' ? 'ar_AE' : 'en_US',
      alternateLocale: locale === 'ar' ? 'en_US' : 'ar_AE',
      title: copy.metaTitle,
      description: copy.metaDescription,
      images: [
        {
          url: cover.srcLarge,
          width: cover.widthLarge,
          height: cover.heightLarge,
          alt: cover.alt[locale],
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.metaTitle,
      description: copy.metaDescription,
      images: [cover.srcLarge],
    },
  };
}

export default async function WorkArchivePage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const categoryNames = Object.fromEntries(
    WORK_FILTERS.map((filter) => [filter.id, locale === 'ar' ? filter.ar : filter.en]),
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: dict.workArchive.metaTitle,
    description: dict.workArchive.metaDescription,
    url: `${site.url}/${locale}/work`,
    numberOfItems: WORK_TOTAL,
    hasPart: WORK_ARCHIVE.map((project) => ({
      '@type': 'CreativeWork',
      name: locale === 'ar' ? project.nameAr : project.name,
      url: `${site.url}/${locale}/work/${project.slug}`,
      image: `${site.url}${project.cover.srcLarge}`,
    })),
  };

  return (
    <>
      <WorkArchive
        locale={locale}
        copy={dict.workArchive}
        projects={WORK_ARCHIVE.map(toWorkCard)}
        filters={WORK_FILTERS}
        categoryNames={categoryNames}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}
