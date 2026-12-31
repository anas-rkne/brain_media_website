import type { Locale } from '../i18n/config';
import type { CaseStudyContent, CaseStudyEntry } from './types';
import { TEDX_WEBSITE_CASE } from './tedx';
import { THREEWEEQ_CASE } from './threeweeq';

/**
 * Detailed case studies, keyed by archive slug. Projects without an entry
 * keep the shorter gallery-only case page.
 */
export const WORK_CASE_STUDIES: Readonly<Record<string, CaseStudyEntry>> = {
  'tedx-alfalah': TEDX_WEBSITE_CASE,
  '3weeq-web': THREEWEEQ_CASE,
};

export function getWorkCaseStudy(slug: string, locale: Locale): CaseStudyContent | undefined {
  return WORK_CASE_STUDIES[slug]?.[locale];
}
