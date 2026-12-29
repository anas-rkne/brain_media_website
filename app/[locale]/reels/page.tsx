import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ReelsLibrary from '@/components/site/reels/ReelsLibrary';
import { getDictionary } from '@/lib/i18n';
import { isLocale } from '@/lib/i18n/config';
import { REELS, toReelViews } from '@/lib/reels';
import { defaultOgImage } from '@/lib/seo';
import { site } from '@/lib/site';

type LocaleParams = { params: Promise<{ locale: string }> };

/** Public date for the reels structured data (2026 edition). */
const REEL_UPLOAD_DATE = '2026-01-01';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = getDictionary(locale).reels;
  const path = `/${locale}/reels`;
  const ogImage = defaultOgImage(locale);

  return {
    metadataBase: new URL(site.url),
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: {
      canonical: path,
      languages: {
        en: '/en/reels',
        ar: '/ar/reels',
        'x-default': '/en/reels',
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
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.metaTitle,
      description: copy.metaDescription,
      images: [ogImage.url],
    },
  };
}

export default async function ReelsPage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const copy = dict.reels;
  const views = toReelViews(REELS, copy);
  const path = `/${locale}/reels`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: copy.metaTitle,
    description: copy.metaDescription,
    url: `${site.url}${path}`,
    inLanguage: locale === 'ar' ? 'ar' : 'en',
    numberOfItems: views.length,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: views.length,
      itemListElement: views.map((reel, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'VideoObject',
          name: reel.title,
          description: `${reel.title} — ${reel.meta}`,
          thumbnailUrl: `${site.url}${reel.poster}`,
          contentUrl: `${site.url}${reel.video}`,
          uploadDate: REEL_UPLOAD_DATE,
          width: reel.width,
          height: reel.height,
          duration: `PT${reel.duration}S`,
          isPartOf: {
            '@type': 'CollectionPage',
            name: copy.metaTitle,
            url: `${site.url}${path}`,
          },
        },
      })),
    },
  };

  return (
    <>
      <ReelsLibrary locale={locale} copy={copy} reels={views} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}
