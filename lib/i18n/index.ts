import type { Locale } from './config';
import type { Dictionary } from './dictionary';
import en from './en';
import ar from './ar';

const dictionaries: Record<Locale, Dictionary> = { en, ar };

/**
 * Returns the dictionary for a validated locale. Callers receive the locale
 * from the `[locale]` route params, so there is no hidden global state.
 */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export { dictionaries };
export type {
  Dictionary,
  SectionHeadCopy,
  ServiceItem,
  ValueState,
  WorkProjectCopy,
  WorkArchiveCopy,
  WorkCaseCopy,
  ReelItemCopy,
  ReelsWallCopy,
  ReelsCopy,
} from './dictionary';
export type { Locale } from './config';
