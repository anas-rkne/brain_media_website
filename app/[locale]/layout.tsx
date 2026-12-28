import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { getDictionary } from '@/lib/i18n';
import { isLocale, localeDirection, locales, type Locale } from '@/lib/i18n/config';
import { defaultOgImage, siteJsonLd } from '@/lib/seo';
import { site } from '@/lib/site';
import '../globals.css';

type LocaleParams = { params: Promise<{ locale: string }> };

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050608',
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const path = `/${locale}`;
  const ogImage = defaultOgImage(locale);
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

  return {
    metadataBase: new URL(site.url),
    title: dict.meta.title,
    description: dict.meta.description,
    applicationName: site.name,
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    publisher: site.name,
    verification: googleVerification
      ? { google: googleVerification }
      : undefined,
    alternates: {
      canonical: path,
      languages: {
        en: '/en',
        ar: '/ar',
        'x-default': '/en',
      },
    },
    openGraph: {
      type: 'website',
      url: path,
      siteName: site.name,
      locale: dict.meta.ogLocale,
      alternateLocale: locale === 'en' ? 'ar_AE' : 'en_US',
      title: dict.meta.title,
      description: dict.meta.description,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.meta.title,
      description: dict.meta.description,
      images: [ogImage.url],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleParams & { children: React.ReactNode }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html
      lang={locale}
      dir={localeDirection[locale]}
      className="antialiased"
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preload"
          href={
            locale === 'ar'
              ? '/fonts/brain/changa-arabic.woff2'
              : '/fonts/brain/space-grotesk-latin.woff2'
          }
          as="font"
          crossOrigin=""
          type="font/woff2"
        />
        <link
          rel="preload"
          href="/fonts/3206eb66b875a5b3-s.p.3gjg6tthudz5a.woff2"
          as="font"
          crossOrigin=""
          type="font/woff2"
        />
        <link
          rel="preload"
          href="/fonts/83afe278b6a6bb3c-s.p.45535valc9rzk.woff2"
          as="font"
          crossOrigin=""
          type="font/woff2"
        />
        <link
          rel="preload"
          href="/assets/01-hero/brain-mesh.bin"
          as="fetch"
          crossOrigin=""
          media="(min-width: 1024px) and (pointer: fine)"
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteJsonLd()).replace(/</g, '\\u003c'),
          }}
        />
        {children}
      </body>
    </html>
  );
}
