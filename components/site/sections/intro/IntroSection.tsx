import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import { INTRO_GALLERY_COLUMNS } from '@/lib/intro-gallery';
import IntroScene from './IntroScene';

export default function IntroSection({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  return (
    <section
      id="intro"
      aria-labelledby="intro-title"
      /* The 620svh section owns its own fixed grid inside the sticky stage,
         so the page-level plotter grid is switched off here. */
      style={{ backgroundImage: 'none' }}
    >
      <IntroScene
        intro={dict.intro}
        locale={locale}
        gallery={INTRO_GALLERY_COLUMNS}
      />
    </section>
  );
}
