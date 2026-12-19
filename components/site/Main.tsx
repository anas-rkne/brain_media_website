import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import HeroSection from './sections/hero/HeroSection';
import IntroSection from './sections/intro/IntroSection';
import ServicesSection from './sections/services/ServicesSection';
import WorkSection from './sections/work/WorkSection';
import ProductionSection from './sections/production/ProductionSection';
import UspSection from './sections/usp/UspSection';
import ProcessSection from './sections/process/ProcessSection';
import PackagesSection from './sections/packages/PackagesSection';
import PartnersSection from './sections/partners/PartnersSection';
import FaqSection from './sections/faq/FaqSection';
import ContactSection from './sections/contact/ContactSection';
import InstagramSection from './sections/instagram/InstagramSection';

export default function Main({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  return (
    <main className="relative">
      <HeroSection dict={dict} locale={locale} />
      <IntroSection dict={dict} locale={locale} />
      <div className="relative mx-2 max-w-content md:mx-4 lg:mx-auto">
        <ServicesSection dict={dict} />
        <WorkSection dict={dict} locale={locale} />
      </div>

      {/* The curve runs to the screen edges — a plate at the end of the row has
          to be cut by the screen, or the row reads as a carousel in a box. */}
      <ProductionSection dict={dict} />

      <UspSection dict={dict} />

      <ProcessSection dict={dict} locale={locale} />

      <PackagesSection dict={dict} />

      <PartnersSection dict={dict} />

      <FaqSection dict={dict} />

      <ContactSection dict={dict} />

      <InstagramSection dict={dict} locale={locale} />
    </main>
  );
}
