import { ArrowIcon } from '@/components/site/icons';
import SilentVideo from '@/components/site/SilentVideo';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import { WORK_PROJECTS } from '@/lib/work';
import { WORK_TOTAL } from '@/lib/work-archive';
import styles from './work.module.css';

/**
 * §04 — the Instrument-style feature grid: six projects as large rounded
 * media cards, image edge to edge, caption underneath. The spans alternate
 * 8/4, 4/8, 8/4 on wide screens, collapse to equal halves on tablets, and to
 * a single column on phones. Projects with a film (the TEDx event card in the
 * second slot) autoplay it silently on loop in place of the cover, still fully
 * framed on phones over a blurred copy of its poster. Every card opens its
 * case page; the closing rule opens the archive of all forty-eight.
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
      <div className={styles.inner}>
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
                  <figure
                    className={styles.media}
                    data-media={project.video ? 'video' : 'image'}
                    data-mobile-video={project.video?.mobile ? 'true' : undefined}
                  >
                    {project.video ? (
                      <>
                        <span
                          className={styles.videoBackdrop}
                          style={{ backgroundImage: `url("${project.video.poster}")` }}
                          aria-hidden="true"
                        />
                        <picture className={styles.videoPoster}>
                          {project.video.mobile && (
                            <source
                              media="(max-width: 767px)"
                              srcSet={project.video.mobile.poster}
                            />
                          )}
                          <img
                            className={styles.videoPosterImg}
                            src={project.video.poster}
                            alt=""
                            width={project.video.width}
                            height={project.video.height}
                            loading="lazy"
                            decoding="async"
                          />
                        </picture>
                        <SilentVideo
                          className={styles.video}
                          src={project.video.src}
                          poster={project.video.poster}
                          width={project.video.width}
                          height={project.video.height}
                          mobile={project.video.mobile}
                        />
                      </>
                    ) : (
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
                    )}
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
