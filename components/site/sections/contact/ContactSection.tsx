import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import { site, whatsappHref } from '@/lib/site';
import {
  ArrowIcon,
  InstagramIcon,
  MailIcon,
  PinterestIcon,
  WhatsAppIcon,
} from '@/components/site/icons';
import InstagramCard from './InstagramCard';
import styles from './contact.module.css';

/**
 * §13 — the closing move. One action, stated once; the Instagram window sits
 * in the middle and the direct lines stay beside it for anyone who would
 * rather copy a number than open a chat. No form: this is the door.
 */
export default function ContactSection({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const contact = dict.contact;

  return (
    <section
      id="contact"
      className={styles.root}
      aria-labelledby="contact-title"
    >
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.copy}>
            <p className={styles.eyebrow} data-reveal="up">
              <span className={styles.eyebrowDot} aria-hidden="true" />
              {contact.eyebrow}
            </p>

            <h2 id="contact-title" className={styles.title} data-reveal="up">
              <span className={styles.titleLead}>{contact.titleLead}</span>{' '}
              <span className={styles.accent}>{contact.titleAccent}</span>
            </h2>

            <p className={styles.lead} data-reveal="up">
              {contact.lead}
            </p>

            <div className={styles.action} data-reveal="up">
              <a
                className={styles.primary}
                href={whatsappHref(contact.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className={styles.primaryIcon} />
                <span>{contact.cta}</span>
                <ArrowIcon className={styles.primaryArrow} />
              </a>
              <p className={styles.note}>{contact.note}</p>
            </div>
          </div>

          <InstagramCard dict={dict} locale={locale} />

          <aside className={styles.direct} data-reveal="up">
            <p className={styles.directLabel}>{contact.directLabel}</p>

            <ul className={styles.rows}>
              <li>
                <a
                  className={styles.row}
                  href={site.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <InstagramIcon className={styles.rowIcon} />
                  <span className={styles.rowLabel}>{contact.instagram}</span>
                  <span className={styles.rowValue} dir="ltr">
                    {site.instagram.handle}
                  </span>
                  <ArrowIcon className={styles.rowArrow} />
                </a>
              </li>

              <li>
                <a
                  className={styles.row}
                  href={site.pinterest.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <PinterestIcon className={styles.rowIcon} />
                  <span className={styles.rowLabel}>{contact.pinterest}</span>
                  <span className={styles.rowValue} dir="ltr">
                    {site.pinterest.handle}
                  </span>
                  <ArrowIcon className={styles.rowArrow} />
                </a>
              </li>

              <li>
                <a className={styles.row} href={`mailto:${site.email}`}>
                  <MailIcon className={styles.rowIcon} />
                  <span className={styles.rowLabel}>{contact.email}</span>
                  <span className={styles.rowValue} dir="ltr">
                    {site.email}
                  </span>
                  <ArrowIcon className={styles.rowArrow} />
                </a>
              </li>

              <li>
                <a
                  className={styles.row}
                  href={whatsappHref(contact.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon className={styles.rowIcon} />
                  <span className={styles.rowLabel}>{contact.whatsapp}</span>
                  <span className={styles.rowValue} dir="ltr">
                    {site.phone}
                  </span>
                  <ArrowIcon className={styles.rowArrow} />
                </a>
              </li>
            </ul>

            <p className={styles.location}>{contact.location}</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
