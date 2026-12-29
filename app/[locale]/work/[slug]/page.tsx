import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import WorkCase from '@/components/site/archive/WorkCase';
import { getDictionary } from '@/lib/i18n';
import { isLocale } from '@/lib/i18n/config';
import { site } from '@/lib/site';
import {
  WORK_ARCHIVE,
  getWorkCategory,
  getWorkProject,
} from '@/lib/work-archive';
import { workLocationLabel, workServiceLabel } from '@/lib/work-services';

type CaseParams = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return WORK_ARCHIVE.map((project) => ({ slug: project.slug }));
}

function localizedName(
  project: NonNullable<ReturnType<typeof getWorkProject>>,
  locale: 'en' | 'ar',
): string {
  return locale === 'ar' ? project.nameAr : project.name;
}

function descriptionFor(
  project: NonNullable<ReturnType<typeof getWorkProject>>,
  locale: 'en' | 'ar',
): string {
  const name = localizedName(project, locale);
  const category = getWorkCategory(project.category);
  const categoryName = category ? (locale === 'ar' ? category.ar : category.en) : project.category;
  const location = workLocationLabel(project.location, locale);

  return locale === 'ar'
    ? `${name} — ${categoryName} لقطاع ${project.sector} في ${location}، ${project.year}. مشروع من ${site.name}.`
    : `${name} — ${categoryName} for ${project.sector} in ${location}, ${project.year}. A ${site.name} project.`;
}

export async function generateMetadata({ params }: CaseParams): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const project = getWorkProject(slug);
  if (!project) notFound();

  const dict = getDictionary(locale);
  const name = localizedName(project, locale);
  const description = descriptionFor(project, locale);
  const path = `/${locale}/work/${project.slug}`;
  const title = `${name} — ${site.name}`;

  return {
    metadataBase: new URL(site.url),
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        en: `/en/work/${project.slug}`,
        ar: `/ar/work/${project.slug}`,
        'x-default': `/en/work/${project.slug}`,
      },
    },
    openGraph: {
      type: 'article',
      url: path,
      siteName: site.name,
      locale: dict.meta.ogLocale,
      alternateLocale: locale === 'en' ? 'ar_AE' : 'en_US',
      title,
      description,
      images: [
        {
          url: project.cover.srcLarge,
          width: project.cover.widthLarge,
          height: project.cover.heightLarge,
          alt: project.cover.alt[locale],
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [project.cover.srcLarge],
    },
  };
}

export default async function WorkCasePage({ params }: CaseParams) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const project = getWorkProject(slug);
  if (!project) notFound();

  const dict = getDictionary(locale);
  const name = localizedName(project, locale);
  const description = descriptionFor(project, locale);
  const path = `/${locale}/work/${project.slug}`;

  /* A film case shows every manifest frame; image-only cases skip frame 01,
     which is the cover. */
  const listed = project.video ? project.gallery : project.gallery.slice(1);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name,
    description,
    url: `${site.url}${path}`,
    inLanguage: locale === 'ar' ? 'ar' : 'en',
    dateCreated: String(project.year),
    creator: {
      '@type': 'Organization',
      name: site.name,
      url: site.url,
    },
    image: [
      `${site.url}${project.cover.srcLarge}`,
      ...listed.map((image) => `${site.url}${image.src}`),
    ],
    ...(project.video
      ? {
          associatedMedia: {
            '@type': 'VideoObject',
            name: `${name} — recap`,
            description,
            thumbnailUrl: `${site.url}${project.video.poster}`,
            uploadDate: project.video.date,
            contentUrl: `${site.url}${project.video.src}`,
            width: project.video.width,
            height: project.video.height,
            duration: `PT${project.video.duration}S`,
          },
        }
      : {}),
    about: project.sector,
    locationCreated: {
      '@type': 'Place',
      name: workLocationLabel(project.location, locale),
    },
    keywords: project.services.map((service) => workServiceLabel(service, locale)).join(', '),
    isPartOf: {
      '@type': 'CollectionPage',
      name: dict.workArchive.metaTitle,
      url: `${site.url}/${locale}/work`,
    },
  };

  return (
    <>
      <WorkCase project={project} locale={locale} dict={dict} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}
