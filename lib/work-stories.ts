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
export const WORK_STORIES: Partial<Record<string, Record<Locale, string>>> = {
  shahe: {
    ar:
      'كيف نحوّل طقوس الشاي اليومية إلى هوية بصرية لها حكايتها الخاصة؟ في «حكاية شاهي»، استلهمنا من دفء الجلسات الشعبية وأصالة التفاصيل المحلية، وصمّمنا هوية تجمع بين الطابع التراثي والأسلوب المعاصر. من الخط العربي والألوان الدافئة إلى الرسومات وتصاميم الباكيجنق، كل تفصيل يكمّل الحكاية. خلّ مشروعك يحكي قصته بهوية تميّزه.',
    en:
      'How do we turn daily tea rituals into a visual identity with a story of its own? For Hikayat Shahi, we drew from the warmth of traditional gatherings and the authenticity of local details, and designed an identity that blends heritage with a contemporary feel. From Arabic calligraphy and warm colours to illustrations and packaging design, every detail completes the story. Let your project tell its story through an identity that sets it apart.',
  },
};

export function getWorkStory(slug: string, locale: Locale): string | undefined {
  return WORK_STORIES[slug]?.[locale];
}
