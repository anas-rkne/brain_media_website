'use client';

import { useId, useState, type CSSProperties } from 'react';
import type { Dictionary } from '@/lib/i18n';
import { site, whatsappHref } from '@/lib/site';
import {
  ArrowIcon,
  InstagramIcon,
  PinterestIcon,
  WhatsAppIcon,
} from '@/components/site/icons';
import styles from './faq.module.css';

/**
 * §12 — the objections wall. Eight questions in the order people actually
 * ask them, answered in plain language, with a direct line to WhatsApp for
 * everything the list does not cover.
 */
export default function FaqSection({ dict }: { dict: Dictionary }) {
  const faq = dict.faq;
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const baseId = useId();

  return (
    <section id="faq" className={styles.root} aria-labelledby="faq-title">
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.left}>
            <header className={styles.head}>
              <p className={styles.eyebrow} data-reveal="up">
                <span className={styles.eyebrowDot} aria-hidden="true" />
                {faq.eyebrow}
              </p>
              <h2 id="faq-title" className={styles.title} data-reveal="up">
                <span className={styles.titleLead}>{faq.titleLead}</span>{' '}
                <span className={styles.accent}>{faq.titleAccent}</span>
              </h2>
              <p className={styles.aside} data-reveal="up">
                {faq.aside}
              </p>
            </header>

            <aside className={styles.helper} data-reveal="up">
              <p className={styles.helperTitle}>{faq.helper.title}</p>
              <p className={styles.helperText}>{faq.helper.body}</p>

              <a
                className={styles.helperCta}
                href={whatsappHref(faq.helper.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className={styles.helperIcon} />
                <span>{faq.helper.whatsapp}</span>
                <ArrowIcon className={styles.helperArrow} />
              </a>

              <div className={styles.helperLinks}>
                <a
                  href={site.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={dict.nav.instagram}
                >
                  <InstagramIcon className={styles.helperIcon} />
                  {site.instagram.handle}
                </a>
                <a
                  href={site.pinterest.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={dict.nav.pinterest}
                >
                  <PinterestIcon className={styles.helperIcon} />
                  {site.pinterest.handle}
                </a>
              </div>
            </aside>
          </div>

          <ul className={styles.list} aria-label={faq.listLabel}>
            {faq.items.map((item, index) => {
              const isOpen = openIndex === index;
              const buttonId = `${baseId}-question-${index}`;
              const panelId = `${baseId}-answer-${index}`;

              return (
                <li
                  key={item.question}
                  className={styles.item}
                  data-open={isOpen ? 'true' : undefined}
                  data-reveal="up"
                  style={
                    { '--reveal-delay': `${index * 0.04}` } as CSSProperties
                  }
                >
                  <h3 className={styles.questionWrap}>
                    <button
                      type="button"
                      id={buttonId}
                      className={styles.question}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                    >
                      <span className={styles.number} aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className={styles.questionText}>
                        {item.question}
                      </span>
                      <span className={styles.sign} aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <path
                            d="M12 5v14M5 12h14"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={styles.panel}
                    data-open={isOpen ? 'true' : undefined}
                    inert={!isOpen}
                  >
                    <div className={styles.panelInner}>
                      <p className={styles.answer}>{item.answer}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
