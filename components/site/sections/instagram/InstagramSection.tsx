import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import { INSTAGRAM_POSTS, instagramProfile } from '@/lib/instagram';
import { ArrowIcon, InstagramIcon } from '@/components/site/icons';
import styles from './instagram.module.css';

/**
 * §14 — the Instagram window. One editorial column (handle, statement, follow
 * CTA) beside a quiet profile card: avatar, name, live counters and a 3×2
 * grid of the latest posts. Everything is a static snapshot, so the section
 * costs no API call and renders identically on every build.
 */
export default function InstagramSection({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const copy = dict.instagram;
  const profile = instagramProfile;
  const compact = (value: number) => value.toLocaleString('en-US');

  return (
    <section
      className={styles.root}
      aria-labelledby="instagram-title"
    >
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow} data-reveal="up">
            <span className={styles.eyebrowDot} aria-hidden="true" />
            {copy.eyebrow}
          </p>

          <h2 id="instagram-title" className={styles.title} data-reveal="up">
            <span className={styles.titleLead}>{copy.titleLead}</span>{' '}
            <span className={styles.accent}>{copy.titleAccent}</span>
          </h2>

          <p className={styles.lead} data-reveal="up">
            {copy.lead}
          </p>

          <div className={styles.action} data-reveal="up">
            <a
              className={styles.cta}
              href={profile.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <InstagramIcon className={styles.ctaIcon} />
              <span>{copy.cta}</span>
              <ArrowIcon className={styles.ctaArrow} />
            </a>
          </div>
        </div>

        <div className={styles.panel} data-reveal="up">
          <a
            className={styles.profile}
            href={profile.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              className={styles.avatar}
              src={profile.avatar.src}
              alt=""
              width={profile.avatar.width}
              height={profile.avatar.height}
              loading="lazy"
              decoding="async"
            />
            <span className={styles.profileText}>
              <span className={styles.profileName}>{profile.name[locale]}</span>
              <span className={styles.profileHandle} dir="ltr">
                {profile.handle}
              </span>
              <span className={styles.profileBio}>{profile.bio[locale]}</span>
            </span>
          </a>

          <dl className={styles.stats}>
            <div className={styles.stat}>
              <dt>{compact(profile.posts)}</dt>
              <dd>{copy.postsLabel}</dd>
            </div>
            <div className={styles.stat}>
              <dt>{compact(profile.followers)}</dt>
              <dd>{copy.followersLabel}</dd>
            </div>
            <div className={styles.stat}>
              <dt>{compact(profile.following)}</dt>
              <dd>{copy.followingLabel}</dd>
            </div>
          </dl>

          <ul className={styles.grid} aria-label={copy.galleryLabel}>
            {INSTAGRAM_POSTS.map((post, index) => (
              <li key={post.src} className={styles.cell}>
                <a
                  className={styles.tile}
                  href={post.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${profile.handle} — ${copy.postsLabel} ${index + 1}`}
                >
                  <img
                    className={styles.tileImage}
                    src={post.src}
                    alt=""
                    width={post.width}
                    height={post.height}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className={styles.tileOverlay} aria-hidden="true">
                    <InstagramIcon className={styles.tileIcon} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
