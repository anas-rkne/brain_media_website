import type { Dictionary } from '@/lib/i18n';
import SectionHead from '../shared/SectionHead';
import ServiceNode from './ServiceNode';
import ServiceWires from './ServiceWires';
import BrainMark from './BrainMark';
import styles from './services.module.css';

/**
 * The traces are measured from the real DOM (see ServiceWires) so the SVG user
 * space equals CSS pixels. That is the whole point: a 0–100 viewBox stretched
 * with preserveAspectRatio="none" is what used to skew every run and flatten
 * the signal dots into ovals.
 */
export default function ServicesSection({ dict }: { dict: Dictionary }) {
  const services = dict.services;

  return (
    <section
      id="services"
      className={styles.services}
      aria-labelledby="services-title"
    >
      <div className={styles.inner}>
        <SectionHead label={services.label} aside={services.aside} />

        <div className={styles.heading}>
          <h2 id="services-title" className={styles.title} data-reveal="up">
            {services.titleLead}{' '}
            <span className={styles.accent}>{services.titleAccent}</span>
          </h2>
          <p className={styles.lead} data-reveal="fade">
            {services.lead}
          </p>
        </div>

        <div className={styles.stage} data-reveal="fade">
          <div className={styles.processor} data-processor aria-hidden="true">
            <span className={styles.ring}>
              <svg className={styles.ringA} viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="49"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.4"
                  strokeDasharray="0.6 3.4"
                  opacity="0.3"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="49"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  strokeDasharray="14 293"
                  strokeDashoffset="-24"
                  opacity="0.55"
                />
              </svg>
              <svg className={styles.ringB} viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="43"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.4"
                  strokeDasharray="3 7"
                  opacity="0.18"
                />
                <path
                  d="M50 4.5V9M50 91v4.5M4.5 50H9M91 50h4.5"
                  stroke="currentColor"
                  strokeWidth="0.6"
                  opacity="0.4"
                />
              </svg>
            </span>
            <BrainMark />
          </div>

          <ServiceWires />

          {services.items.map((item, index) => (
            <ServiceNode
              key={item.step}
              item={item}
              index={index}
              includesLabel={services.includesLabel}
            />
          ))}
        </div>

        <p className={styles.note} data-reveal="up">
          {services.noteLead}{' '}
          <span className={styles.accent}>{services.noteAccent}</span>
        </p>
      </div>
    </section>
  );
}
