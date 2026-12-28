import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AboutContent from '@/components/site/legal/AboutContent';
import { ABOUT_CONTENT } from '@/lib/about-content';
import { isLocale } from '@/lib/i18n/config';
import { defaultOgImage } from '@/lib/seo';
import { site } from '@/lib/site';

type LocaleParams = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = ABOUT_CONTENT[locale];
  const path = `/${locale}/about`;
  const otherLocale = locale === 'en' ? 'ar' : 'en';

  return {
    metadataBase: new URL(site.url),
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: {
      canonical: path,
      languages: {
        en: '/en/about',
        ar: '/ar/about',
        'x-default': '/en/about',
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

export default async function AboutPage({ params }: LocaleParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const copy = ABOUT_CONTENT[locale];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: copy.metaTitle,
    description: copy.metaDescription,
    url: `${site.url}/${locale}/about`,
    inLanguage: locale === 'ar' ? 'ar' : 'en',
    mainEntity: {
      '@type': 'Organization',
      name: site.name,
      url: site.url,
      email: site.email,
      telephone: site.phone,
      sameAs: [site.instagram.url, site.pinterest.url],
    },
  };

  return (
    <>
      <AboutContent copy={copy} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}
