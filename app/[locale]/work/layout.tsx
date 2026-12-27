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

/**
 * The archive and every case page share the studio's chrome. Keeping it in the
 * route layout means the header can stay a client component (for the scroll
 * pill and the language switch) while each page underneath stays static.
 */
export default async function WorkLayout({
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
