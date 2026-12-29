import type { Dictionary, Locale } from '@/lib/i18n';
import { PRODUCTION_RAIL } from '@/lib/production';
import VektorLabGallery, { type ExperimentItem } from '@/components/ui/image-gallery';
import styles from './production.module.css';

/**
 * §05 — production. The reference gallery, full-bleed: seven reels three times
 * over on a ring, the centre plate named by the stage title. Each card rests
 * on its still and plays once with sound when its play square is pressed; the
 * studio chrome's top band is reserved and empty.
 */
export default function ProductionSection({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const production = dict.production;

  const experiments: ExperimentItem[] = PRODUCTION_RAIL.map((reel) => {
    const line = production.items[reel.slug];

    return {
      id: reel.slug,
      label: line.client,
      description: `${line.sector} · 00:${String(reel.duration).padStart(2, '0')}`,
      poster: reel.poster,
      video: reel.video,
    };
  });

  return (
    <section id="production" className={styles.stage} aria-labelledby="production-title">
      <h2 id="production-title" className={styles.srOnly}>
        {production.title}
      </h2>

      <VektorLabGallery
        experiments={experiments}
        brandName="Brain Media"
        copyrightText="©2026"
        playLabel={production.play}
        pauseLabel={production.pause}
        sectionLabel={production.label}
        allReelsHref={`/${locale}/reels`}
        allReelsLabel={production.allReels}
      />
    </section>
  );
}
