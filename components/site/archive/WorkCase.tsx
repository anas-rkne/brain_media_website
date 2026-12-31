import type { Dictionary, Locale } from '@/lib/i18n';
import {
  WORK_TOTAL,
  getAdjacentWork,
  getCompanionWork,
  getRelatedWork,
  getWorkCategory,
  workFormat,
  type WorkProject,
} from '@/lib/work-archive';
import { getWorkStory } from '@/lib/work-stories';
import { getWorkCaseStudy } from '@/lib/case-studies';
import { workLocationLabel, workServiceLabel } from '@/lib/work-services';
import { ArrowIcon } from '@/components/site/icons';
import SilentVideo from '@/components/site/SilentVideo';
import EventReels from '@/components/site/reels/EventReels';
import CaseStudy from './CaseStudy';
import styles from './case.module.css';

/** Projects that carry the TEDx reel wall under their gallery. */
const EVENT_REEL_SLUG = 'tedx-alfalah-event';

type WorkCaseProps = {
  project: WorkProject;
  locale: Locale;
  dict: Dictionary;
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function projectName(project: WorkProject, locale: Locale): string {
  return locale === 'ar' ? project.nameAr : project.name;
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * A case page is a mounted print, not a modal: the cover gets the wall, the
 * facts sit in a quiet column, and the supporting frames follow in the order
 * they were shot. No generated copy — only the manifest's own metadata.
 */
export default function WorkCase({ project, locale, dict }: WorkCaseProps) {
  const copy = dict.workCase;
  const name = projectName(project, locale);
  const category = getWorkCategory(project.category);
  const categoryName = category ? (locale === 'ar' ? category.ar : category.en) : project.category;
  const story = getWorkStory(project.slug, locale);
  const caseStudy = getWorkCaseStudy(project.slug, locale);
  const adjacent = getAdjacentWork(project.slug);
  const related = getRelatedWork(project, 3);
  const companion = getCompanionWork(project);
  const companionCategory = companion ? getWorkCategory(companion.category) : undefined;
  const companionCategoryName = companionCategory
    ? locale === 'ar'
      ? companionCategory.ar
      : companionCategory.en
    : (companion?.category ?? '');
  /**
   * A project with a film plays it silently in the hero in place of the cover
   * still, and the gallery lists every manifest frame. Image-only cases keep
   * the cover as frame 01 and list the rest.
   */
  const frames = project.video ? project.gallery : project.gallery.slice(1);
  const total = project.video ? frames.length : project.gallery.length;
  const frameStart = project.video ? 1 : 2;

  return (
    <article className={styles.case}>
      <header className={styles.hero}>
        <div className={styles.topline}>
          <a className={styles.back} href={`/${locale}/work`}>
            <ArrowIcon className={styles.backArrow} />
            <span>{copy.back}</span>
          </a>
          <p className={styles.counter}>
            <span>{copy.indexLabel}</span>
            <span className={styles.counterValue}>
              {pad(project.index)} <span aria-hidden="true">/</span> {pad(WORK_TOTAL)}
            </span>
          </p>
        </div>

        <div className={styles.heroGrid}>
          <div className={styles.heroText}>
            <p className={styles.eyebrow}>
              {categoryName}
              <span aria-hidden="true"> · </span>
              {project.year}
            </p>
            <h1 className={styles.title}>{name}</h1>
            <p className={styles.sector}>{project.sector}</p>

            {project.website && (
              <a
                className={styles.visit}
                href={project.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  {copy.visit}
                  <span className={styles.visitHost}>{hostOf(project.website)}</span>
                </span>
                <ArrowIcon className={styles.visitArrow} />
              </a>
            )}
          </div>

          <figure className={styles.cover}>
            <div
              className={`${styles.coverFrame} ${project.video ? styles.videoFrame : ''}`}
              data-mobile-video={project.video?.mobile ? 'true' : undefined}
            >
              <picture>
                {project.video?.mobile && (
                  <source
                    media="(max-width: 767px)"
                    srcSet={project.video.mobile.poster}
                  />
                )}
                <img
                  className={styles.coverImage}
                  src={project.video ? project.video.poster : project.cover.srcLarge}
                  srcSet={
                    project.video
                      ? undefined
                      : `${project.cover.src} ${project.cover.width}w, ${project.cover.srcLarge} ${project.cover.widthLarge}w`
                  }
                  sizes="(max-width: 899px) calc(100vw - 2 * var(--bm-gutter)), 58vw"
                  alt={project.cover.alt[locale]}
                  width={project.video ? project.video.width : project.cover.widthLarge}
                  height={project.video ? project.video.height : project.cover.heightLarge}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
              {project.video && (
                <SilentVideo
                  className={styles.coverVideo}
                  src={project.video.src}
                  poster={project.video.poster}
                  width={project.video.width}
                  height={project.video.height}
                  mobile={project.video.mobile}
                />
              )}
              <span className={styles.formatTag}>
                {project.video ? (
                  project.video.mobile ? (
                    <>
                      <span className={styles.formatWide}>
                        {workFormat(project.video.width, project.video.height)}
                      </span>
                      <span className={styles.formatNarrow}>
                        {workFormat(project.video.mobile.width, project.video.mobile.height)}
                      </span>
                    </>
                  ) : (
                    workFormat(project.video.width, project.video.height)
                  )
                ) : (
                  project.format
                )}
              </span>
            </div>
          </figure>
        </div>
      </header>

      <div className={styles.body}>
        <aside className={styles.facts}>
          <dl className={styles.specs}>
            <div className={styles.spec}>
              <dt>{copy.servicesLabel}</dt>
              <dd>
                <ul className={styles.services}>
                  {project.services.map((service) => (
                    <li key={service}>{workServiceLabel(service, locale)}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div className={styles.spec}>
              <dt>{copy.categoryLabel}</dt>
              <dd>{categoryName}</dd>
            </div>
            <div className={styles.spec}>
              <dt>{copy.sectorLabel}</dt>
              <dd>{project.sector}</dd>
            </div>
            <div className={styles.spec}>
              <dt>{copy.locationLabel}</dt>
              <dd>{workLocationLabel(project.location, locale)}</dd>
            </div>
            <div className={styles.spec}>
              <dt>{copy.yearLabel}</dt>
              <dd>{project.year}</dd>
            </div>
          </dl>
        </aside>

        <div className={styles.main}>
          {story && <p className={styles.story}>{story}</p>}

          {frames.length > 0 && (
            <section className={styles.gallery} aria-labelledby="case-gallery">
              <header className={styles.rule}>
                <h2 id="case-gallery" className={styles.ruleLabel}>
                  {copy.galleryLabel}
                </h2>
                <span className={styles.ruleCount} aria-hidden="true">
                  {pad(total)}
                </span>
              </header>

              <div className={styles.frames}>
                {frames.map((image, index) => (
                  <figure key={image.src} className={styles.frame}>
                    <div className={styles.frameImage}>
                      <img
                        src={image.src}
                        alt={image.alt[locale]}
                        width={image.width}
                        height={image.height}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <figcaption className={styles.frameCaption}>
                      <span>
                        {pad(index + frameStart)} / {pad(total)}
                      </span>
                      <span aria-hidden="true">{workFormat(image.width, image.height)}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {project.slug === EVENT_REEL_SLUG && <EventReels locale={locale} dict={dict} />}

          {companion && (
            <section className={styles.companion} aria-labelledby="case-companion">
              <header className={styles.rule}>
                <h2 id="case-companion" className={styles.ruleLabel}>
                  {copy.companionLabel}
                </h2>
                <span className={styles.ruleCount} aria-hidden="true">
                  {pad(companion.index)}
                </span>
              </header>

              <a className={styles.companionCard} href={`/${locale}/work/${companion.slug}`}>
                <span className={styles.companionFrame}>
                  <img
                    src={companion.cover.src}
                    srcSet={`${companion.cover.src} ${companion.cover.width}w, ${companion.cover.srcLarge} ${companion.cover.widthLarge}w`}
                    sizes="(max-width: 639px) calc(100vw - 2 * var(--bm-gutter)), (max-width: 899px) 90vw, 300px"
                    alt={companion.cover.alt[locale]}
                    width={companion.cover.width}
                    height={companion.cover.height}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className={styles.companionBody}>
                  <span className={styles.companionMeta}>
                    {companionCategoryName}
                    <span aria-hidden="true"> · </span>
                    {companion.year}
                  </span>
                  <span className={styles.companionName}>
                    {projectName(companion, locale)}
                  </span>
                  <span className={styles.companionCta}>
                    {copy.companionCta}
                    <ArrowIcon className={styles.companionArrow} />
                  </span>
                </span>
              </a>
            </section>
          )}
        </div>
      </div>

      {caseStudy && <CaseStudy study={caseStudy} />}

      {adjacent && (
        <nav className={styles.pager} aria-label={copy.pagerLabel}>
          <a className={styles.pagerLink} href={`/${locale}/work/${adjacent.previous.slug}`}>
            <span className={styles.pagerLabel}>
              <ArrowIcon className={styles.pagerArrow} />
              {copy.previous}
            </span>
            <span className={styles.pagerName}>
              {projectName(adjacent.previous, locale)}
            </span>
            <span className={styles.pagerMeta} aria-hidden="true">
              {pad(adjacent.previous.index)} / {pad(WORK_TOTAL)}
            </span>
          </a>
          <a
            className={`${styles.pagerLink} ${styles.pagerNext}`}
            href={`/${locale}/work/${adjacent.next.slug}`}
          >
            <span className={styles.pagerLabel}>
              {copy.next}
              <ArrowIcon className={styles.pagerArrow} />
            </span>
            <span className={styles.pagerName}>{projectName(adjacent.next, locale)}</span>
            <span className={styles.pagerMeta} aria-hidden="true">
              {pad(adjacent.next.index)} / {pad(WORK_TOTAL)}
            </span>
          </a>
        </nav>
      )}

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="case-related">
          <header className={styles.rule}>
            <h2 id="case-related" className={styles.ruleLabel}>
              {copy.related}
            </h2>
            <a className={styles.allWork} href={`/${locale}/work`}>
              {copy.allWork}
              <ArrowIcon className={styles.allWorkArrow} />
            </a>
          </header>

          <div className={styles.relatedGrid}>
            {related.map((item) => {
              const relatedName = projectName(item, locale);
              const relatedCategory = getWorkCategory(item.category);
              const relatedLabel = relatedCategory
                ? locale === 'ar'
                  ? relatedCategory.ar
                  : relatedCategory.en
                : item.category;

              return (
                <a
                  key={item.slug}
                  className={styles.relatedCard}
                  href={`/${locale}/work/${item.slug}`}
                >
                  <span className={styles.relatedFrame}>
                    <img
                      src={item.cover.src}
                      srcSet={`${item.cover.src} ${item.cover.width}w, ${item.cover.srcLarge} ${item.cover.widthLarge}w`}
                      sizes="(max-width: 639px) calc(100vw - 2 * var(--bm-gutter)), 30vw"
                      alt={item.cover.alt[locale]}
                      width={item.cover.width}
                      height={item.cover.height}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className={styles.relatedIndex} aria-hidden="true">
                      {pad(item.index)}
                    </span>
                    {item.featured && <span className={styles.relatedMark} aria-hidden="true" />}
                  </span>
                  <span className={styles.relatedName}>{relatedName}</span>
                  <span className={styles.relatedMeta}>
                    {relatedLabel}
                    <span aria-hidden="true"> · </span>
                    {item.year}
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
