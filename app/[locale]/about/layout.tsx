import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import Cursor from '@/components/site/Cursor';
import SiteEffects from '@/components/effects/SiteEffects';
import SmoothScroll from '@/components/effects/SmoothScroll';
import SynapticCursor from '@/components/effects/SynapticCursor';
import { getDictionary } from '@/lib/i18n';
import { isLocale } from '@/lib/i18n/config';

type LocaleParams = { params: Promise<{ locale: string }> };

/** Shared studio chrome for the About page, mirroring the work/legal pages. */
export default async function AboutLayout({
  children,
  params,
}: LocaleParams & { children: ReactNode }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);

  return (
    <>
      <div className="page">
        <Header
          locale={locale}
          nav={dict.nav}
          whatsappMessage={dict.hero.whatsappMessage}
        />
        <main id="top" className="relative">
          {children}
        </main>
        <Footer dict={dict} locale={locale} />
      </div>
      <Cursor />
      <SiteEffects />
      <SmoothScroll />
      <SynapticCursor />
    </>
  );
}
