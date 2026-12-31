import type { ReactNode } from 'react';
import type { CaseBlock, CaseStudyContent } from '@/lib/case-studies/types';
import styles from './case-study.module.css';

type CaseStudyProps = {
  study: CaseStudyContent;
};

/** Unicode isolates keep Latin tokens intact inside RTL paragraphs. */
const LRI = '\u2066';
const PDI = '\u2069';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Isolate route-like tokens (e.g. `/live/screen`) so RTL text keeps them whole. */
function bidi(text: string): string {
  return text.replace(/\/[A-Za-z][A-Za-z0-9\-_/[\]]*/g, (match) => `${LRI}${match}${PDI}`);
}

/** Isolate a whole LTR run, such as a numeric stat value. */
function ltr(text: string): string {
  return `${LRI}${text}${PDI}`;
}

function Block({ block }: { block: CaseBlock }) {
  let inner: ReactNode = null;

  switch (block.kind) {
    case 'text':
      inner = (
        <div className={styles.text}>
          {block.paragraphs.map((paragraph, index) => (
            <p key={index}>{bidi(paragraph)}</p>
          ))}
        </div>
      );
      break;

    case 'list':
      inner = (
        <ul className={`${styles.list} ${block.columns === 2 ? styles.listTwo : ''}`}>
          {block.items.map((item, index) => (
            <li key={index}>
              <span className={styles.bullet} aria-hidden="true" />
              {bidi(item)}
            </li>
          ))}
        </ul>
      );
      break;

    case 'cards':
      inner = (
        <ul className={`${styles.cards} ${block.variant === 'steps' ? styles.steps : ''}`}>
          {block.items.map((item, index) => (
            <li key={index} className={styles.card}>
              <span className={styles.cardIndex} aria-hidden="true">
                {pad(index + 1)}
              </span>
              <h4 className={styles.cardTitle}>{bidi(item.title)}</h4>
              <p className={styles.cardBody}>{bidi(item.body)}</p>
            </li>
          ))}
        </ul>
      );
      break;

    case 'kv':
      inner = (
        <dl className={`${styles.kv} ${block.columns === 3 ? styles.kvThree : ''}`}>
          {block.items.map((item, index) => (
            <div key={index} className={styles.kvItem}>
              <dt>{bidi(item.label)}</dt>
              <dd>{bidi(item.value)}</dd>
            </div>
          ))}
        </dl>
      );
      break;

    case 'table':
      inner = (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                {block.head.map((heading, index) => (
                  <th key={index} scope="col">
                    {bidi(heading)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} data-label={block.head[cellIndex]}>
                      {bidi(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      break;

    case 'chips':
      inner = (
        <div className={styles.chipGroups}>
          {block.groups.map((group, index) => (
            <div key={index} className={styles.chipGroup}>
              {group.label && <span className={styles.chipLabel}>{bidi(group.label)}</span>}
              <ul className={styles.chips}>
                {group.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{bidi(item)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
      break;

    case 'callout':
      inner = (
        <blockquote className={styles.callout}>
          {block.title && <strong className={styles.calloutTitle}>{bidi(block.title)}</strong>}
          <p>{bidi(block.body)}</p>
        </blockquote>
      );
      break;

    case 'swatches':
      inner = (
        <ul className={styles.swatches}>
          {block.items.map((item, index) => (
            <li key={index} className={styles.swatch}>
              <span
                className={styles.swatchChip}
                style={{ backgroundColor: item.hex }}
                aria-hidden="true"
              />
              <span className={styles.swatchBody}>
                <span className={styles.swatchName}>
                  {bidi(item.name)} <code>{ltr(item.hex)}</code>
                </span>
                <span className={styles.swatchRole}>{bidi(item.role)}</span>
              </span>
            </li>
          ))}
        </ul>
      );
      break;

    case 'flow':
      inner = (
        <ol className={styles.flow}>
          {block.steps.map((step, index) => (
            <li key={index} className={styles.flowStep}>
              <span className={styles.flowKicker}>{bidi(step.kicker)}</span>
              <h4 className={styles.flowTitle}>{bidi(step.title)}</h4>
              <ul>
                {step.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{bidi(item)}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      );
      break;
  }

  return (
    <div className={styles.block}>
      {block.title && block.kind !== 'callout' && (
        <p className={styles.blockTitle}>
          <span aria-hidden="true" />
          {bidi(block.title)}
        </p>
      )}
      {inner}
    </div>
  );
}

/**
 * Long-form project dossier mounted under the gallery on selected case pages.
 * A server component: every chapter is an anchor target listed in the table of
 * contents, and the whole study is plain semantic HTML that inherits the case
 * page's dark editorial language.
 */
export default function CaseStudy({ study }: CaseStudyProps) {
  return (
    <section className={styles.study} aria-labelledby="case-study-title">
      <header className={styles.head}>
        <div className={styles.rule}>
          <span className={styles.ruleLabel}>{study.label}</span>
          <span className={styles.ruleCount} aria-hidden="true">
            {pad(study.chapters.length)}
          </span>
        </div>

        <h2 id="case-study-title" className={styles.title}>
          {bidi(study.title)}
        </h2>

        <div className={styles.lead}>
          {study.lead.map((paragraph, index) => (
            <p key={index}>{bidi(paragraph)}</p>
          ))}
        </div>

        <dl className={styles.stats}>
          {study.stats.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <dt className={styles.statLabel}>{stat.label}</dt>
              <dd className={styles.statValue}>{ltr(stat.value)}</dd>
            </div>
          ))}
        </dl>

        <nav className={styles.toc} aria-label={study.tocLabel}>
          <span className={styles.tocLabel}>{study.tocLabel}</span>
          <ol className={styles.tocList}>
            {study.chapters.map((chapter) => (
              <li key={chapter.id}>
                <a href={`#case-${chapter.id}`}>
                  <span className={styles.tocNumber}>{chapter.number}</span>
                  {bidi(chapter.kicker)}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <div className={styles.chapters}>
        {study.chapters.map((chapter) => (
          <section
            key={chapter.id}
            id={`case-${chapter.id}`}
            className={styles.chapter}
            aria-labelledby={`case-${chapter.id}-title`}
          >
            <header className={styles.chapterHead}>
              <span className={styles.chapterNumber}>{chapter.number}</span>
              <p className={styles.chapterKicker}>{bidi(chapter.kicker)}</p>
              <h3 id={`case-${chapter.id}-title`} className={styles.chapterTitle}>
                {bidi(chapter.title)}
              </h3>
              {chapter.lead && <p className={styles.chapterLead}>{bidi(chapter.lead)}</p>}
            </header>

            <div className={styles.chapterBody}>
              {chapter.blocks.map((block, index) => (
                <Block key={index} block={block} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className={styles.foot}>
        <div className={styles.rule}>
          <span className={styles.ruleLabel}>{study.tagsLabel}</span>
        </div>
        <ul className={styles.tags}>
          {study.tags.map((tag) => (
            <li key={tag}>{bidi(tag)}</li>
          ))}
        </ul>
      </footer>
    </section>
  );
}
