import { ArrowIcon } from '@/components/site/icons';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import { WORK_PROJECTS } from '@/lib/work';
import { WORK_TOTAL } from '@/lib/work-archive';
import SectionHead from '../shared/SectionHead';
import styles from './work.module.css';

/**
 * §04 — the Instrument-style feature grid: six projects as large rounded
 * media cards, image edge to edge, caption underneath. The spans alternate
 * 8/4, 4/8, 8/4 on wide screens, collapse to equal halves on tablets, and to
 * a single column on phones. Every card opens its case page; the closing rule
 * opens the archive of all fifty-four.
 */
export default function WorkSection({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const work = dict.work;
  const archiveHref = `/${locale}/work`;
  const viewAll = work.viewAll.replace('{count}', String(WORK_TOTAL));

  return (
    <section id="work" className={styles.work} aria-labelledby="work-title">
      {/* The shared section rule fades in with the site's reveal script. When
          scripting is off, keep this section's rule visible with its content. */}
      <noscript>
        <style>{'#work [data-reveal]{opacity:1 !important;transform:none !important;visibility:visible !important;}'}</style>
      </noscript>

      <div className={styles.inner}>
        <SectionHead label={work.label} aside={work.aside} />

        <h2 id="work-title" className={styles.title}>
          {work.titleLead}{' '}
          <span className={styles.accent}>{work.titleAccent}</span>{' '}
          {work.titleTail}
        </h2>

        <ol className={styles.grid}>
          {WORK_PROJECTS.map((project, index) => {
            const copy = work.projects[project.slug];
            const wide = index % 4 === 0 || index % 4 === 3;
            const href = `${archiveHref}/${project.slug}`;
            /* 8/4 cards at ≥1200px; equal halves between 900 and 1199. */
            const sizes = wide
              ? '(max-width: 899px) 100vw, (max-width: 1199px) 50vw, 66vw'
              : '(max-width: 899px) 100vw, (max-width: 1199px) 50vw, 33vw';

            return (
              <li
                key={project.slug}
                className={styles.cell}
                data-span={wide ? 'wide' : 'narrow'}
              >
                <a className={styles.card} href={href}>
                  <figure className={styles.media}>
                    <img
                      className={styles.image}
                      src={project.cover.srcLarge}
                      srcSet={`${project.cover.src} ${project.cover.width}w, ${project.cover.srcLarge} ${project.cover.widthLarge}w`}
                      sizes={sizes}
                      alt=""
                      width={project.cover.widthLarge}
                      height={project.cover.heightLarge}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className={styles.badge} aria-hidden="true">
                      {work.openProject}
                    </span>
                  </figure>

                  <div className={styles.caption}>
                    <h3 className={styles.client}>{copy.name}</h3>
                    <p className={styles.description}>{copy.description}</p>
                    <p className={styles.meta}>{copy.meta}</p>
                  </div>
                </a>
              </li>
            );
          })}
        </ol>

        <a className={styles.all} href={archiveHref}>
          <span>{viewAll}</span>
          <ArrowIcon className={styles.allArrow} />
        </a>
      </div>
    </section>
  );
}
