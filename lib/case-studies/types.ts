import type { Locale } from '../i18n/config';

/**
 * Long-form case studies layered under a project's gallery.
 *
 * Each project report is transcribed into a small, typed block language so the
 * page can present a whole system (modules, surfaces, stack, QA, delivery)
 * without dumping raw Markdown. Both locales share the same block order; only
 * the strings differ.
 */

export interface CaseStat {
  value: string;
  label: string;
}

export interface CaseCard {
  title: string;
  body: string;
}

export interface CaseKeyValue {
  label: string;
  value: string;
}

export interface CaseFlowStep {
  kicker: string;
  title: string;
  items: string[];
}

export interface CaseSwatch {
  name: string;
  hex: string;
  role: string;
}

interface CaseBlockBase {
  /** Optional sub-heading printed above the block with a yellow marker. */
  title?: string;
}

export type CaseBlock = CaseBlockBase &
  (
    | { kind: 'text'; paragraphs: string[] }
    | { kind: 'list'; items: string[]; columns?: 1 | 2 }
    | { kind: 'cards'; items: CaseCard[]; variant?: 'grid' | 'steps' }
    | { kind: 'kv'; items: CaseKeyValue[]; columns?: 2 | 3 }
    | { kind: 'table'; head: string[]; rows: string[][] }
    | { kind: 'chips'; groups: { label?: string; items: string[] }[] }
    | { kind: 'callout'; body: string }
    | { kind: 'swatches'; items: CaseSwatch[] }
    | { kind: 'flow'; steps: CaseFlowStep[] }
  );

export interface CaseChapter {
  /** Anchor suffix: rendered as `#case-<id>`. */
  id: string;
  number: string;
  /** Short chapter name used in the table of contents and above the title. */
  kicker: string;
  title: string;
  lead?: string;
  blocks: CaseBlock[];
}

export interface CaseStudyContent {
  /** Rule label above the study, e.g. "Case study". */
  label: string;
  title: string;
  lead: string[];
  stats: CaseStat[];
  tocLabel: string;
  chapters: CaseChapter[];
  tagsLabel: string;
  tags: string[];
}

export type CaseStudyEntry = Record<Locale, CaseStudyContent>;
