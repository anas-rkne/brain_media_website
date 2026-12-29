'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Locale, WorkArchiveCopy } from '@/lib/i18n';
import type { WorkCard, WorkFilter, WorkFilterInfo } from '@/lib/work-archive';
import { ArrowIcon } from '@/components/site/icons';
import styles from './archive.module.css';

type ViewMode = 'sheet' | 'index';

type WorkArchiveProps = {
  locale: Locale;
  copy: WorkArchiveCopy;
  projects: readonly WorkCard[];
  filters: readonly WorkFilterInfo[];
  categoryNames: Record<string, string>;
};

const FILTER_IDS: readonly WorkFilter[] = [
  'all',
  'featured',
  'identity',
  'content',
  'digital',
];

function isFilter(value: string | null): value is WorkFilter {
  return value !== null && (FILTER_IDS as readonly string[]).includes(value);
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function projectName(project: WorkCard, locale: Locale): string {
  return locale === 'ar' ? project.nameAr : project.name;
}

function coverSrcSet(project: WorkCard): string {
  return `${project.cover.src} ${project.cover.width}w, ${project.cover.srcLarge} ${project.cover.widthLarge}w`;
}

/** One plate on the contact sheet: contained image, frame marks, caption. */
function Plate({
  project,
  locale,
  copy,
  categoryNames,
  eager,
}: {
  project: WorkCard;
  locale: Locale;
  copy: WorkArchiveCopy;
  categoryNames: Record<string, string>;
  eager: boolean;
}) {
  const name = projectName(project, locale);

  return (
    <article className={styles.plate}>
      <a className={styles.plateLink} href={`/${locale}/work/${project.slug}`}>
        <span className={styles.frame}>
          <img
            className={styles.image}
            src={project.cover.src}
            srcSet={coverSrcSet(project)}
            sizes="(max-width: 639px) calc(100vw - 2 * var(--bm-gutter)), (max-width: 1023px) 44vw, 29vw"
            alt={project.cover.alt[locale]}
            width={project.cover.width}
            height={project.cover.height}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
          <span className={styles.plateIndex} aria-hidden="true">
            {pad(project.index)}
          </span>
          {project.featured && (
            <span className={styles.plateFeatured}>
              <span className={styles.featureMark} aria-hidden="true" />
              <span className={styles.srOnly}>{copy.featuredLabel}</span>
            </span>
          )}
          <span
            className={styles.plateFormat}
            title={`${copy.formatLabel} ${project.format}`}
            aria-hidden="true"
          >
            {project.format}
          </span>
        </span>

        <span className={styles.caption}>
          <span className={styles.captionText}>
            <span className={styles.plateName}>{name}</span>
            <span className={styles.plateMeta}>
              {categoryNames[project.category] ?? project.category}
              <span aria-hidden="true"> · </span>
              {project.year}
            </span>
          </span>
          <span className={styles.plateArrow} aria-hidden="true">
            <ArrowIcon />
          </span>
        </span>
      </a>
    </article>
  );
}

/** The default view: year chapters of uniform 4:5 plates. */
function Sheet({
  groups,
  locale,
  copy,
  categoryNames,
}: {
  groups: readonly (readonly [number, readonly WorkCard[]])[];
  locale: Locale;
  copy: WorkArchiveCopy;
  categoryNames: Record<string, string>;
}) {
  if (!groups.length) {
    return <p className={styles.empty}>{copy.empty}</p>;
  }

  return (
    <div className={styles.sheet}>
      {groups.map(([year, items]) => (
        <section key={year} className={styles.chapter} aria-labelledby={`work-year-${year}`}>
          <header className={styles.chapterHead}>
            <h2 id={`work-year-${year}`} className={styles.chapterYear}>
              {year}
            </h2>
            <span className={styles.chapterRule} aria-hidden="true" />
            <span className={styles.chapterCount} aria-hidden="true">
              {items.length}
            </span>
          </header>
          <div className={styles.grid}>
            {items.map((project, index) => (
              <Plate
                key={project.slug}
                project={project}
                locale={locale}
                copy={copy}
                categoryNames={categoryNames}
                eager={index < 3}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** The typographic view: a scannable index with a sticky plate preview. */
function Index({
  projects,
  locale,
  copy,
  categoryNames,
}: {
  projects: readonly WorkCard[];
  locale: Locale;
  copy: WorkArchiveCopy;
  categoryNames: Record<string, string>;
}) {
  const [active, setActive] = useState(projects[0]?.slug ?? '');
  const current = projects.find((project) => project.slug === active) ?? projects[0];

  if (!projects.length) {
    return <p className={styles.empty}>{copy.empty}</p>;
  }

  return (
    <div className={styles.index}>
      <div className={styles.indexList}>
        <div className={styles.indexHead} aria-hidden="true">
          <span />
          <span>{copy.indexProject}</span>
          <span>{copy.indexCategory}</span>
          <span>{copy.indexSector}</span>
          <span>{copy.indexYear}</span>
          <span />
        </div>

        <ol className={styles.rows}>
          {projects.map((project) => {
            const name = projectName(project, locale);
            const isActive = current?.slug === project.slug;

            return (
              <li key={project.slug}>
                <a
                  className={styles.row}
                  href={`/${locale}/work/${project.slug}`}
                  data-active={isActive || undefined}
                  onPointerEnter={() => setActive(project.slug)}
                  onFocus={() => setActive(project.slug)}
                >
                  <span className={styles.rowIndex} aria-hidden="true">
                    {pad(project.index)}
                  </span>
                  <span className={styles.rowName}>{name}</span>
                  <span className={styles.rowCategory}>
                    {categoryNames[project.category] ?? project.category}
                  </span>
                  <span className={styles.rowSector}>{project.sector}</span>
                  <span className={styles.rowYear}>{project.year}</span>
                  <ArrowIcon className={styles.rowArrow} />
                </a>
              </li>
            );
          })}
        </ol>

        <p className={styles.indexHint}>{copy.indexHint}</p>
      </div>

      {current && (
        <aside className={styles.preview} aria-hidden="true">
          <div className={styles.previewFrame}>
            <img
              className={styles.image}
              src={current.cover.src}
              srcSet={coverSrcSet(current)}
              sizes="(max-width: 1023px) 0px, 360px"
              alt=""
              width={current.cover.width}
              height={current.cover.height}
              loading="lazy"
              decoding="async"
            />
            <span className={styles.plateIndex}>{pad(current.index)}</span>
            {current.featured && <span className={styles.previewMark} />}
            <span className={styles.plateFormat}>{current.format}</span>
          </div>
          <p className={styles.previewName}>{projectName(current, locale)}</p>
          <p className={styles.previewMeta}>
            {categoryNames[current.category] ?? current.category}
            <span aria-hidden="true"> · </span>
            {current.year}
          </p>
        </aside>
      )}
    </div>
  );
}

export default function WorkArchive({
  locale,
  copy,
  projects,
  filters,
  categoryNames,
}: WorkArchiveProps) {
  const [filter, setFilter] = useState<WorkFilter>('all');
  const [view, setView] = useState<ViewMode>('sheet');

  /* The archive is static; filters live in the query string but are applied on
     the client so the page keeps prerendering and every project stays in the
     HTML for crawlers and for visitors without JavaScript. */
  useEffect(() => {
    const apply = () => {
      const params = new URLSearchParams(window.location.search);
      const nextFilter = params.get('filter');
      setFilter(isFilter(nextFilter) ? nextFilter : 'all');
      setView(params.get('view') === 'index' ? 'index' : 'sheet');
    };

    apply();
    window.addEventListener('popstate', apply);
    return () => window.removeEventListener('popstate', apply);
  }, []);

  const syncUrl = (nextFilter: WorkFilter, nextView: ViewMode) => {
    const url = new URL(window.location.href);
    if (nextFilter === 'all') url.searchParams.delete('filter');
    else url.searchParams.set('filter', nextFilter);
    if (nextView === 'sheet') url.searchParams.delete('view');
    else url.searchParams.set('view', nextView);
    window.history.replaceState(window.history.state, '', url);
  };

  const chooseFilter = (next: WorkFilter) => {
    setFilter(next);
    syncUrl(next, view);
  };

  const chooseView = (next: ViewMode) => {
    setView(next);
    syncUrl(filter, next);
  };

  const visible = useMemo(
    () =>
      projects.filter((project) => {
        if (filter === 'all') return true;
        if (filter === 'featured') return project.featured;
        return project.category === filter;
      }),
    [projects, filter],
  );

  const groups = useMemo(() => {
    const byYear = new Map<number, WorkCard[]>();
    for (const project of visible) {
      const list = byYear.get(project.year);
      if (list) list.push(project);
      else byYear.set(project.year, [project]);
    }
    return [...byYear.entries()].map(([year, items]) => [year, items] as const);
  }, [visible]);

  const stats = useMemo(
    () => ({
      all: projects.length,
      identity: filters.find((item) => item.id === 'identity')?.count ?? 0,
      content: filters.find((item) => item.id === 'content')?.count ?? 0,
      digital: filters.find((item) => item.id === 'digital')?.count ?? 0,
    }),
    [projects.length, filters],
  );

  return (
    <div className={styles.archive}>
      <header className={styles.hero}>
        <div className={styles.heroRule}>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <p className={styles.eyebrow} aria-hidden="true">
            {pad(stats.all)} / {copy.sheet}
          </p>
        </div>

        <h1 id="archive-title" className={styles.title}>
          {copy.titleLead} <span className={styles.titleAccent}>{copy.titleAccent}</span>
        </h1>

        <div className={styles.heroFoot}>
          <p className={styles.lead}>{copy.lead}</p>
          <dl className={styles.stats}>
            <div className={styles.stat}>
              <dt>{stats.all}</dt>
              <dd>{copy.statsProjects}</dd>
            </div>
            <div className={styles.stat}>
              <dt>{stats.identity}</dt>
              <dd>{copy.statsIdentities}</dd>
            </div>
            <div className={styles.stat}>
              <dt>{stats.content}</dt>
              <dd>{copy.statsProductions}</dd>
            </div>
            <div className={styles.stat}>
              <dt>{stats.digital}</dt>
              <dd>{copy.statsDigital}</dd>
            </div>
          </dl>
        </div>

        <noscript>
          <p className={styles.noscript}>{copy.noscript}</p>
        </noscript>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.toolbarInner}>
          <div className={styles.filters} role="group" aria-label={copy.filtersLabel}>
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                className={styles.chip}
                aria-pressed={filter === item.id}
                onClick={() => chooseFilter(item.id)}
              >
                <span>{locale === 'ar' ? item.ar : item.en}</span>
                <span className={styles.chipCount}>{item.count}</span>
              </button>
            ))}
          </div>

          <div className={styles.tools}>
            <p className={styles.live} aria-live="polite" aria-atomic="true">
              {copy.showing} {visible.length} {copy.of} {projects.length}
            </p>
            <a className={styles.reelsLink} href={`/${locale}/reels`}>
              <span>{copy.reelsLink}</span>
              <ArrowIcon className={styles.reelsArrow} />
            </a>
            <div className={styles.views} role="group" aria-label={copy.viewLabel}>
              <button
                type="button"
                className={styles.viewButton}
                aria-pressed={view === 'sheet'}
                onClick={() => chooseView('sheet')}
              >
                {copy.sheet}
              </button>
              <button
                type="button"
                className={styles.viewButton}
                aria-pressed={view === 'index'}
                onClick={() => chooseView('index')}
              >
                {copy.index}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.results}>
        {view === 'sheet' ? (
          <Sheet
            groups={groups}
            locale={locale}
            copy={copy}
            categoryNames={categoryNames}
          />
        ) : (
          <Index
            projects={visible}
            locale={locale}
            copy={copy}
            categoryNames={categoryNames}
          />
        )}
      </div>
    </div>
  );
}
