'use client';

import { usePathname } from 'next/navigation';
import styles from '@/components/site/archive/case.module.css';

const COPY = {
  en: {
    code: '404 — Work archive',
    title: 'Project not found',
    body: 'This project is not in the archive. It may have moved, or the link is incomplete.',
    cta: 'See all 55 projects',
  },
  ar: {
    code: '٤٠٤ — أرشيف الأعمال',
    title: 'المشروع غير موجود',
    body: 'هذا المشروع ليس في الأرشيف. ربما تم نقله، أو أن الرابط غير مكتمل.',
    cta: 'شاهد كل المشاريع (55)',
  },
} as const;

export default function WorkCaseNotFound() {
  const pathname = usePathname();
  const segment = (pathname ?? '').split('/')[1];
  const locale = segment === 'ar' ? 'ar' : 'en';
  const copy = COPY[locale];

  return (
    <section className={styles.notFound} aria-labelledby="work-not-found-title">
      <p className={styles.notFoundCode}>{copy.code}</p>
      <h1 id="work-not-found-title" className={styles.notFoundTitle}>
        {copy.title}
      </h1>
      <p className={styles.notFoundBody}>{copy.body}</p>
      <a className={styles.notFoundCta} href={`/${locale}/work`}>
        {copy.cta}
      </a>
    </section>
  );
}
