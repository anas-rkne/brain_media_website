import { Fragment } from 'react';
import type { AboutCopy } from '@/lib/about-content';
import BrainMark from '../BrainMark';
import styles from './about.module.css';

/** Turns **brand** markers into highlighted inline spans. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={index} className={styles.strong}>
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}

export default function AboutContent({ copy }: { copy: AboutCopy }) {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.hero}>
          <div className={styles.metaRow}>
            <p className={styles.eyebrow}>{copy.eyebrow}</p>
            <p className={styles.brandTag}>{copy.brand}</p>
          </div>

          <h1 className={styles.title}>
            {copy.titleLead} <span className={styles.titleAccent}>{copy.titleAccent}</span>
          </h1>
        </header>

        <div className={styles.storyLayout}>
          <aside className={styles.aside} aria-hidden="true">
            <BrainMark className={styles.asideMark} />
            <p className={styles.asideBrand}>{copy.brand}</p>
            <span className={styles.asideRule} />
            <p className={styles.asideMeta}>{copy.meta}</p>
          </aside>

          <div className={styles.story}>
            {copy.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className={index === 0 ? styles.paragraphLead : styles.paragraph}
              >
                <RichText text={paragraph} />
              </p>
            ))}

            <blockquote className={styles.highlight}>
              <RichText text={copy.highlight} />
            </blockquote>

            <p className={styles.paragraph}>{copy.closing}</p>
            <p className={styles.signature}>{copy.signature}</p>
          </div>
        </div>

        <section className={styles.system} aria-labelledby="about-system-title">
          <div className={styles.systemHead}>
            <p className={styles.systemEyebrow}>{copy.system.eyebrow}</p>
            <h2 id="about-system-title" className={styles.systemTitle}>
              {copy.system.titleLead}{' '}
              <span className={styles.titleAccent}>{copy.system.titleAccent}</span>
            </h2>
            <p className={styles.systemLead}>{copy.system.lead}</p>
          </div>

          <ol className={styles.steps}>
            {copy.system.steps.map((step, index) => (
              <li key={step.title} className={styles.step}>
                <span className={styles.stepNum} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className={styles.stepBody}>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepText}>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
