import type { ServiceItem } from '@/lib/i18n';
import ServiceIcon, { type ServiceIconName } from './ServiceIcon';
import styles from './services.module.css';

/** One mark per station, keyed by position on the line. */
const ICONS: readonly ServiceIconName[] = ['identity', 'website', 'social', 'lens', 'growth'];

export default function ServiceNode({
  item,
  index,
  includesLabel,
}: {
  item: ServiceItem;
  index: number;
  includesLabel: string;
}) {
  return (
    <article
      className={styles.node}
      data-node={index + 1}
      style={{ '--k': index } as React.CSSProperties}
    >
      <span className={styles.nodeCorner} aria-hidden="true" />

      <div className={styles.nodeTop}>
        <span className={styles.nodeStep}>[{item.step}]</span>
        <span className={styles.nodeIcon} aria-hidden="true">
          <ServiceIcon name={ICONS[index] ?? 'identity'} />
        </span>
      </div>

      <h3 className={styles.nodeName}>{item.name}</h3>
      <p className={styles.nodeSummary}>{item.summary}</p>

      <p className={styles.nodeIncludes}>
        <span className={styles.visuallyHidden}>{includesLabel}: </span>
        {item.includes.join(' · ')}
      </p>
    </article>
  );
}