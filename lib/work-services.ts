import type { Locale } from './i18n/config';

/**
 * The manifest stores services in Arabic because that is how the studio writes
 * them in the deck. The English case page needs a plain-language equivalent for
 * each term; anything not in this map falls through unchanged, so a new service
 * can never break a page.
 *
 * Sectors stay Latin in both languages — they read as spec tags in the archive
 * (F&B, Café, Fashion), the same way a printer's sheet would label them.
 */
export const WORK_SERVICE_EN: Readonly<Record<string, string>> = {
  'هوية بصرية': 'Visual identity',
  باكيجينغ: 'Packaging',
  شخصية: 'Character',
  ديكور: 'Interior',
  تايبوغرافي: 'Typography',
  'Coffee truck': 'Coffee truck',
  Rebranding: 'Rebranding',
  'لغة بصرية': 'Visual language',
  'هوية عربية': 'Arabic identity',
  مطبوعات: 'Print',
  ألوان: 'Colour palette',
  تطبيقات: 'Applications',
  'اتجاه إبداعي': 'Art direction',
  باترن: 'Pattern',
  'نظام بصري': 'Visual system',
  قوائم: 'Menus',
  'إنتاج بصري': 'Visual production',
  محتوى: 'Content',
  تصوير: 'Photography',
  مونتاج: 'Editing',
  'تجربة رقمية': 'Digital experience',
  حملات: 'Campaigns',
  'إدارة سوشيال': 'Social media management',
  تسويق: 'Marketing',
  تصميم: 'Design',
  'إنتاج فيديو': 'Video production',
  هوية: 'Identity',
  'موقع إلكتروني': 'Website',
  'متجر إلكتروني': 'Online store',
  'هوية الفعالية': 'Event identity',
  'إدارة فعالية': 'Event management',
};

export const WORK_LOCATION_AR: Readonly<Record<string, string>> = {
  'Al Ain': 'العين',
  UAE: 'الإمارات',
  'Abu Dhabi': 'أبوظبي',
  'UAE / Lebanon': 'الإمارات / لبنان',
  Sharjah: 'الشارقة',
  Dubai: 'دبي',
};

export function workServiceLabel(service: string, locale: Locale): string {
  if (locale === 'en') return WORK_SERVICE_EN[service] ?? service;
  return service;
}

export function workLocationLabel(location: string, locale: Locale): string {
  if (locale === 'ar') return WORK_LOCATION_AR[location] ?? location;
  return location;
}
