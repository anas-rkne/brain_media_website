/** Canonical, non-translatable facts about the studio. */
export const site = {
  name: 'Brain Media',
  url: 'https://brainmedia.ae',
  phone: '+971 50 130 3758',
  phoneHref: '+971501303758',
  /** International format without the leading `+`, as wa.me expects. */
  whatsapp: '971501303758',
  email: 'hello@brainmedia.ae',
  instagram: {
    handle: '@brain_media.ae',
    url: 'https://instagram.com/brain_media.ae',
  },
  pinterest: {
    handle: '@brain_media_ae',
    url: 'https://www.pinterest.com/brain_media_ae/',
  },
} as const;

export function whatsappHref(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
