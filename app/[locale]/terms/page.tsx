import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TermsContent from '@/components/site/legal/TermsContent';
import { isLocale } from '@/lib/i18n/config';
import { defaultOgImage } from '@/lib/seo';
import { TERMS_CONDITIONS, TERMS_LAST_UPDATED_ISO } from '@/lib/terms-conditions';
import { site } from '@/lib/site';

type LocaleParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = TERMS_CONDITIONS[locale];
  const path = `/${locale}/terms`;
  const otherLocale = locale === 'en' ? 'ar' : 'en';

  return {
    metadataBase: new URL(site.url),
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: {
      canonical: path,
      languages: {
        en: '/en/terms',
        ar: '/ar/terms',
        'x-default': '/en/terms',
      },
    },
    openGraph: {
      type: 'website',
      url: path,
      siteName: site.name,
      locale: copy.ogLocale,
      alternateLocale: otherLocale === 'ar' ? 'ar_AE' : 'en_US',
      title: copy.metaTitle,
      description: copy.metaDescription,
      images: [defaultOgImage(locale)],
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.metaTitle,
      description: copy.metaDescription,
      images: [defaultOgImage(locale).url],
    },
  };
}

export default async function TermsPage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = TERMS_CONDITIONS[locale];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: copy.metaTitle,
    description: copy.metaDescription,
    url: `${site.url}/${locale}/terms`,
    inLanguage: locale === 'ar' ? 'ar' : 'en',
    dateModified: TERMS_LAST_UPDATED_ISO,
  };

  return (
    <>
      <TermsContent copy={copy} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}
