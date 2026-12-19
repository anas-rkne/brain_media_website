import manifest from '@/docs/work/manifest.json';

export interface IntroGalleryItem {
  slug: string;
  name: string;
  nameAr: string;
  /** 512px-wide cover, for phones. */
  src: string;
  /** Full-width cover, for everything above ~560px. */
  srcLarge: string;
  width: number;
  height: number;
  widthLarge: number;
  heightLarge: number;
}

/**
 * The opening gallery wall in the intro: twenty covers from twenty projects,
 * written down as four vertical columns of five.
 *
 * The assignment balances the native cover heights across the columns (the
 * tall 9:16 covers and the two wide website shots are spread out), so the
 * parallax columns travel similar distances. Only the server component
 * imports this module, which keeps the 55-project manifest out of the client
 * bundle.
 */
const COLUMN_SLUGS = [
  ['froya', 'la-dune', 'de-marquee', 'ad-cafe', 'coral'],
  ['tsayo', 'rimth', 'vante', 'mindo', 'hedwa'],
  ['laab', 'anan', 'sard-captures', 'zumurod', 'floward'],
  ['beans-theory', '3weeq-web', 'sukkara-spa', 'tedx-alfalah', 'sandi-baker'],
] as const;

export const INTRO_GALLERY_COLUMNS: readonly (readonly IntroGalleryItem[])[] =
  COLUMN_SLUGS.map((column) =>
    column.map((slug) => {
      const project = manifest.projects.find((entry) => entry.slug === slug);

      if (!project) {
        throw new Error(
          `[intro-gallery] "${slug}" is listed in the wall but missing from the work manifest`,
        );
      }

      const { cover } = project;

      return {
        slug,
        name: project.name,
        nameAr: project.nameAr,
        src: cover.src,
        srcLarge: cover.srcLarge,
        width: cover.width,
        height: cover.height,
        widthLarge: cover.widthLarge,
        heightLarge: cover.heightLarge,
      };
    }),
  );
