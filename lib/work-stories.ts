import type { Locale } from './i18n/config';

/**
 * Case-study copy is written by a person, not generated from metadata. The
 * manifest's `story` field is an automatic summary and mixes Arabic service
 * names into English, so it is deliberately not rendered.
 *
 * When a real story is ready for a project, add it here and the case page will
 * show it between the title and the specification list. Until then the page
 * relies on the work itself and the factual metadata.
 */
export const WORK_STORIES: Partial<Record<string, Record<Locale, string>>> = {};

export function getWorkStory(slug: string, locale: Locale): string | undefined {
  return WORK_STORIES[slug]?.[locale];
}
