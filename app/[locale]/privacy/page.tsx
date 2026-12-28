import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PrivacyContent from '@/components/site/legal/PrivacyContent';
import { isLocale } from '@/lib/i18n/config';
import { PRIVACY_LAST_UPDATED_ISO, PRIVACY_POLICY } from '@/lib/privacy-policy';
import { defaultOgImage } from '@/lib/seo';
import { site } from '@/lib/site';

type LocaleParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = PRIVACY_POLICY[locale];
  const path = `/${locale}/privacy`;
  const otherLocale = locale === 'en' ? 'ar' : 'en';

  return {
    metadataBase: new URL(site.url),
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: {
      canonical: path,
      languages: {
        en: '/en/privacy',
        ar: '/ar/privacy',
        'x-default': '/en/privacy',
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

export default async function PrivacyPage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = PRIVACY_POLICY[locale];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: copy.metaTitle,
    description: copy.metaDescription,
    url: `${site.url}/${locale}/privacy`,
    inLanguage: locale === 'ar' ? 'ar' : 'en',
    dateModified: PRIVACY_LAST_UPDATED_ISO,
  };

  return (
    <>
      <PrivacyContent copy={copy} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}
