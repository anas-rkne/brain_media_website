import type { PrivacyPolicyCopy, PrivacySection } from '@/lib/privacy-policy';
import BrainMark from '../BrainMark';
import styles from './legal.module.css';

function SectionBlocks({
  copy,
  section,
}: {
  copy: PrivacyPolicyCopy;
  section: PrivacySection;
}) {
  return (
    <div className={styles.blocks}>
      {section.blocks.map((block, index) => {
        if (block.kind === 'sub') {
          return (
            <h3 key={index} className={styles.subheading}>
              {block.text}
            </h3>
          );
        }
        if (block.kind === 'list') {
          return (
            <ul key={index} className={styles.list}>
              {block.items.map((item) => (
                <li key={item} className={styles.listItem}>
                  {item}
                </li>
              ))}
            </ul>
          );
        }
        if (block.kind === 'contact') {
          return (
            <div key={index} className={styles.contactCard}>
              <div className={styles.contactBrand}>
                <BrainMark className={styles.contactMark} />
                <span>{copy.contactBrand}</span>
              </div>
              <dl className={styles.contactList}>
                {copy.contactRows.map((row) => (
                  <div key={row.label} className={styles.contactRow}>
                    <dt className={styles.contactLabel}>{row.label}</dt>
                    <dd className={styles.contactValueWrap}>
                      {row.href ? (
                        <a
                          className={styles.contactValue}
                          href={row.href}
                          dir={row.ltr ? 'ltr' : undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {row.value}
                        </a>
                      ) : (
                        <span
                          className={`${styles.contactValue} ${
                            row.pending ? styles.contactPending : ''
                          }`}
                          dir={row.ltr ? 'ltr' : undefined}
                        >
                          {row.value}
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          );
        }
        return (
          <p key={index} className={styles.paragraph}>
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

export default function PrivacyContent({ copy }: { copy: PrivacyPolicyCopy }) {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.hero}>
          <div className={styles.metaRow}>
            <p className={styles.eyebrow}>{copy.eyebrow}</p>
            <p className={styles.updated}>
              <span className={styles.updatedDot} aria-hidden="true" />
              {copy.lastUpdatedLabel}: {copy.lastUpdated}
            </p>
          </div>

          <h1 className={styles.title}>
            {copy.titleLead} <span className={styles.titleAccent}>{copy.titleAccent}</span>
          </h1>

          <p className={styles.brandLine}>{copy.brandLine}</p>
        </header>

        <div className={styles.layout}>
          <nav className={styles.toc} aria-label={copy.tocAriaLabel}>
            <p className={styles.tocLabel}>{copy.tocLabel}</p>
            <ol className={styles.tocList}>
              {copy.sections.map((section, index) => (
                <li key={section.id}>
                  <a className={styles.tocLink} href={`#${section.id}`}>
                    <span className={styles.tocNum}>{String(index + 1).padStart(2, '0')}</span>
                    <span>{section.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className={styles.content}>
            {copy.sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                className={styles.section}
                aria-labelledby={`${section.id}-title`}
              >
                <div className={styles.sectionHead}>
                  <span className={styles.sectionNum} aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h2 id={`${section.id}-title`} className={styles.sectionTitle}>
                    {section.title}
                  </h2>
                </div>
                <SectionBlocks copy={copy} section={section} />
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
