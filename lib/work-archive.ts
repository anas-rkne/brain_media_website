import manifest from '@/docs/work/manifest.json';
import { WORK_COMPANIONS, WORK_VIDEOS, type WorkVideo } from './work-media';

/**
 * The work archive.
 *
 * The manifest is the source of truth: it is generated from the studio's
 * project folders and carries every localized label, cover and gallery frame.
 * Nothing in this file invents a project — it only normalizes the manifest into
 * the shape the archive and the case pages need.
 */

export type WorkCategory = 'identity' | 'content' | 'digital';
export type WorkFilter = 'all' | 'featured' | WorkCategory;

export interface WorkImage {
  src: string;
  width: number;
  height: number;
  alt: { ar: string; en: string };
}

export interface WorkCover extends WorkImage {
  srcLarge: string;
  widthLarge: number;
  heightLarge: number;
}

export interface WorkProject {
  slug: string;
  name: string;
  nameAr: string;
  category: WorkCategory;
  year: number;
  sector: string;
  location: string;
  services: readonly string[];
  featured: boolean;
  website: string | null;
  /** Optional silent looping film that takes the hero slot on the case page. */
  video: WorkVideo | null;
  cover: WorkCover;
  gallery: readonly WorkImage[];
  /** 1-based position in the displayed archive order. */
  index: number;
  /** Reduced aspect label, e.g. `4:5`, `9:16`, `3:2`. */
  format: string;
}

/** The subset the gallery needs; keeps the manifest out of the client bundle. */
export interface WorkCard {
  slug: string;
  name: string;
  nameAr: string;
  category: WorkCategory;
  year: number;
  sector: string;
  location: string;
  featured: boolean;
  cover: WorkCover;
  index: number;
  format: string;
}

export interface WorkFilterInfo {
  id: WorkFilter;
  en: string;
  ar: string;
  count: number;
}

const CATEGORY_IDS: readonly WorkCategory[] = ['identity', 'content', 'digital'];

const MANIFEST_ORDER = new Map(
  manifest.projects.map((project, index) => [project.slug, index] as const),
);

function greatestCommonDivisor(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x || 1;
}

const COMMON_FORMATS: readonly [number, number, string][] = [
  [4, 5, '4:5'],
  [9, 16, '9:16'],
  [1, 1, '1:1'],
  [3, 2, '3:2'],
  [2, 3, '2:3'],
  [3, 4, '3:4'],
  [4, 3, '4:3'],
  [16, 9, '16:9'],
  [5, 7, '5:7'],
  [7, 9, '7:9'],
];

/**
 * Covers come from mixed sources: 4:5 social frames, 9:16 stories, squares and
 * the occasional landscape. A tolerant label reads better than `256:455` and
 * keeps the plate's format marker honest.
 */
export function workFormat(width: number, height: number): string {
  if (!width || !height) return '';
  const ratio = width / height;

  let best = COMMON_FORMATS[0][2];
  let difference = Number.POSITIVE_INFINITY;

  for (const [a, b, label] of COMMON_FORMATS) {
    const delta = Math.abs(ratio - a / b);
    if (delta < difference) {
      difference = delta;
      best = label;
    }
  }

  if (difference <= 0.1) return best;

  const divisor = greatestCommonDivisor(width, height);
  return `${width / divisor}:${height / divisor}`;
}

function normalize(project: (typeof manifest.projects)[number]): WorkProject {
  const category = CATEGORY_IDS.includes(project.category as WorkCategory)
    ? (project.category as WorkCategory)
    : 'identity';

  return {
    slug: project.slug,
    name: project.name,
    nameAr: project.nameAr,
    category,
    year: project.year,
    sector: project.sector,
    location: project.location,
    services: project.services,
    featured: project.featured,
    website: project.website,
    video: WORK_VIDEOS[project.slug] ?? null,
    cover: project.cover,
    gallery: project.gallery,
    index: 0,
    format: workFormat(project.cover.width, project.cover.height),
  };
}

/**
 * Newest first, then the manifest's own editorial order inside a year. The
 * manifest is grouped by the source contact sheet rather than strictly by date,
 * so grouping by year is what makes the chapters and the counters agree.
 */
export const WORK_ARCHIVE: readonly WorkProject[] = manifest.projects
  .map(normalize)
  .sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    return (MANIFEST_ORDER.get(a.slug) ?? 0) - (MANIFEST_ORDER.get(b.slug) ?? 0);
  })
  .map((project, index) => ({ ...project, index: index + 1 }));

export const WORK_TOTAL = WORK_ARCHIVE.length;

export const WORK_BY_SLUG = new Map(WORK_ARCHIVE.map((project) => [project.slug, project]));

export const WORK_FILTERS: readonly WorkFilterInfo[] = manifest.categories.map((category) => ({
  id: category.id as WorkFilter,
  en: category.en,
  ar: category.ar,
  count: category.count,
}));

export const WORK_YEARS: readonly number[] = Array.from(
  new Set(WORK_ARCHIVE.map((project) => project.year)),
).sort((a, b) => b - a);

export function getWorkProject(slug: string): WorkProject | undefined {
  return WORK_BY_SLUG.get(slug);
}

export function getWorkCategory(id: WorkCategory): WorkFilterInfo | undefined {
  return WORK_FILTERS.find((category) => category.id === id);
}

export function localizedWorkName(project: WorkProject | WorkCard, locale: 'en' | 'ar'): string {
  return locale === 'ar' ? project.nameAr : project.name;
}

/** The previous / next case in the displayed archive order, wrapping at the ends. */
export function getAdjacentWork(slug: string): {
  previous: WorkProject;
  next: WorkProject;
} | null {
  const index = WORK_ARCHIVE.findIndex((project) => project.slug === slug);
  if (index < 0) return null;

  const previous = WORK_ARCHIVE[(index - 1 + WORK_ARCHIVE.length) % WORK_ARCHIVE.length];
  const next = WORK_ARCHIVE[(index + 1) % WORK_ARCHIVE.length];

  return { previous, next };
}

/**
 * The paired case page for projects that belong to the same event or client,
 * e.g. the TEDx event coverage and its website. Rendered as a card under the
 * gallery so each case can be reached from the other.
 */
export function getCompanionWork(project: WorkProject): WorkProject | undefined {
  const slug = WORK_COMPANIONS[project.slug];
  if (!slug) return undefined;
  return WORK_BY_SLUG.get(slug);
}

/** Same discipline first, then the rest of the archive, always excluding the case. */
export function getRelatedWork(project: WorkProject, count = 3): readonly WorkProject[] {
  const same = WORK_ARCHIVE.filter(
    (candidate) => candidate.category === project.category && candidate.slug !== project.slug,
  );
  const rest = WORK_ARCHIVE.filter(
    (candidate) => candidate.category !== project.category && candidate.slug !== project.slug,
  );

  return [...same, ...rest].slice(0, count);
}

export function toWorkCard(project: WorkProject): WorkCard {
  return {
    slug: project.slug,
    name: project.name,
    nameAr: project.nameAr,
    category: project.category,
    year: project.year,
    sector: project.sector,
    location: project.location,
    featured: project.featured,
    cover: project.cover,
    index: project.index,
    format: project.format,
  };
}
