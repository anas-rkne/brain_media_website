import type { WorkProjectCopy } from '@/lib/i18n';
import type { WorkProject } from '@/lib/work';
import styles from './work.module.css';

type Props = {
  project: WorkProject;
  copy: WorkProjectCopy;
  /** 1-based position on the wall, used for the console code. */
  index: number;
  scopeLabel: string;
  visit: string;
};

/**
 * The card's interior. It is rendered three times: once as the real card and
 * twice as inert ghost layers that the glitch displaces. The ghosts drop the
 * alt text and the screen-reader note so the duplicate markup stays silent.
 */
function CardBody({
  project,
  copy,
  index,
  scopeLabel,
  visit,
  decorative = false,
}: Props & { decorative?: boolean }) {
  const { cover, website } = project;

  return (
    <>
      <div className={styles.consoleRow}>
        <span className={styles.code}>BM–{String(index).padStart(2, '0')}</span>
        <span className={styles.sep} aria-hidden="true">
          /
        </span>
        <span className={styles.codeName}>{copy.name}</span>
        <span
          className={styles.status}
          data-state={website ? 'live' : 'archive'}
          aria-hidden="true"
        />
      </div>

      <div className={styles.media}>
        {/* Two hand-cut WebP sizes already exist, so the browser picks the
            file instead of an image optimiser re-encoding it. */}
        <img
          src={cover.src}
          srcSet={`${cover.src} 512w, ${cover.srcLarge} 1400w`}
          sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 32vw"
          width={cover.width}
          height={cover.height}
          alt={decorative ? '' : `${copy.name} — ${copy.meta}`}
          loading="lazy"
          decoding="async"
        />
        <span className={styles.mediaEdge} aria-hidden="true" />
      </div>

      <div className={styles.body}>
        <h3 className={styles.name}>{copy.name}</h3>
        <p className={styles.meta}>{copy.meta}</p>
        <ul className={styles.chips} aria-label={scopeLabel}>
          {copy.scope.map((item) => (
            <li key={item} className={styles.chip}>
              {item}
            </li>
          ))}
        </ul>
        {!decorative && website ? <span className={styles.srOnly}>({visit})</span> : null}
      </div>
    </>
  );
}

/**
 * One brand on the wall, built as a small console: a mono status row over an
 * inset screen, then the name, the sector and the scope chips. The whole card
 * is the link when the brand has a live site. The two ghost layers underneath
 * are the glitch source; `WorkWall` toggles `data-glitch` on the card.
 */
export default function WorkCard({ project, copy, index, scopeLabel, visit }: Props) {
  const { cover, website } = project;

  const body = (
    <>
      <div className={styles.layer} data-layer="base">
        <CardBody
          project={project}
          copy={copy}
          index={index}
          scopeLabel={scopeLabel}
          visit={visit}
        />
      </div>

      <div className={styles.layer} data-layer="r" aria-hidden="true" inert>
        <CardBody
          project={project}
          copy={copy}
          index={index}
          scopeLabel={scopeLabel}
          visit={visit}
          decorative
        />
      </div>

      <div className={styles.layer} data-layer="c" aria-hidden="true" inert>
        <CardBody
          project={project}
          copy={copy}
          index={index}
          scopeLabel={scopeLabel}
          visit={visit}
          decorative
        />
      </div>

      <span className={styles.scan} aria-hidden="true" />
    </>
  );

  if (website) {
    return (
      <a
        className={styles.card}
        data-work-card=""
        data-slot={index}
        data-shape={cover.shape}
        data-live="true"
        href={website}
        target="_blank"
        rel="noopener noreferrer"
      >
        {body}
      </a>
    );
  }

  return (
    <article
      className={styles.card}
      data-work-card=""
      data-slot={index}
      data-shape={cover.shape}
    >
      {body}
    </article>
  );
}
