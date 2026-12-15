import type { Dictionary } from '@/lib/i18n';
import IntroScene from './IntroScene';

export default function IntroSection({ dict }: { dict: Dictionary }) {
  return (
    <section
      id="intro"
      aria-labelledby="intro-title"
      /* The 400svh section owns its own fixed grid inside the sticky stage,
         so the page-level plotter grid is switched off here. */
      style={{ backgroundImage: 'none' }}
    >
      <IntroScene intro={dict.intro} />
    </section>
  );
}
