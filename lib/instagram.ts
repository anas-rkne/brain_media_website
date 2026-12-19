/**
 * The studio's Instagram presence, kept as a static snapshot so the feed
 * section renders instantly and never depends on a live API.
 *
 * The numbers are current as of the last manual update; refresh them here
 * whenever the account grows. Post tiles link out to Instagram — the links
 * can point at the profile or at individual posts.
 */
export const instagramProfile = {
  handle: '@brain_media.ae',
  url: 'https://www.instagram.com/brain_media.ae/',
  name: {
    en: 'Brain Media — Branding Studio',
    ar: 'برين ميديا — استوديو براندينغ',
  },
  bio: {
    en: 'We build brands that sell before they launch.',
    ar: 'نبني براندات تُباع قبل أن تُعلن',
  },
  posts: 217,
  followers: 4555,
  following: 89,
  avatar: {
    src: '/instagram/avatar.webp',
    width: 160,
    height: 160,
  },
} as const;

export interface InstagramPost {
  /** Where the tile opens; the profile page by default, a post URL when known. */
  href: string;
  src: string;
  width: number;
  height: number;
}

export const INSTAGRAM_POSTS: readonly InstagramPost[] = [
  { href: instagramProfile.url, src: '/instagram/post-01.webp', width: 420, height: 525 },
  { href: instagramProfile.url, src: '/instagram/post-02.webp', width: 420, height: 525 },
  { href: instagramProfile.url, src: '/instagram/post-03.webp', width: 420, height: 487 },
  { href: instagramProfile.url, src: '/instagram/post-04.webp', width: 420, height: 525 },
  { href: instagramProfile.url, src: '/instagram/post-05.webp', width: 420, height: 525 },
  { href: instagramProfile.url, src: '/instagram/post-06.webp', width: 420, height: 525 },
];
