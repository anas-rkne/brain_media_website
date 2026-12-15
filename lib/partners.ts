import manifest from '@/content/partners-logos.json';

export interface PartnerLogo {
  /** WebP under `/assets/partners/`. */
  src: string;
  /** Intrinsic size, kept so the browser reserves the right box. */
  width: number;
  height: number;
}

/**
 * The prepared wall, minus `p06`: the source file is an Instagram post
 * rather than a mark, and it reads as a grey rectangle beside the logos.
 * The original stays untouched in `docs/Our partners`.
 */
export const partnerLogos: readonly PartnerLogo[] = manifest
  .filter((logo) => !logo.src.endsWith('/p06.webp'))
  .map(({ src, width, height }) => ({ src, width, height }));
