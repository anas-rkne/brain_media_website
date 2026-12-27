import { notFound } from 'next/navigation';
import Header from '@/components/site/Header';
import Main from '@/components/site/Main';
import Footer from '@/components/site/Footer';
import CopperField from '@/components/site/CopperField';
import Cursor from '@/components/site/Cursor';
import SiteEffects from '@/components/effects/SiteEffects';
import SmoothScroll from '@/components/effects/SmoothScroll';
import SynapticCursor from '@/components/effects/SynapticCursor';
import { getDictionary } from '@/lib/i18n';
import { isLocale } from '@/lib/i18n/config';

type LocaleParams = { params: Promise<{ locale: string }> };

export default async function Home({ params }: LocaleParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);

  return (
    <>
      <CopperField />
      <div className="page">
        <Header
          locale={locale}
          nav={dict.nav}
          whatsappMessage={dict.hero.whatsappMessage}
        />
        <Main dict={dict} locale={locale} />
        <Footer dict={dict} locale={locale} />
      </div>
      <Cursor />
      <SiteEffects />
      <SmoothScroll />
      <SynapticCursor />
    </>
  );
}
