import type { Dictionary } from '@/lib/i18n';
import HeroServiceIcon from './HeroServiceIcon';
import styles from './hero.module.css';

/**
 * The yellow stadium that closes the hero. The services ticker runs inside it:
 * two copies of the group make the loop seamless without any script.
 */
export default function HeroFloor({ hero }: { hero: Dictionary['hero'] }) {
  const items = hero.floor.items;

  return (
    <div className={styles.floor}>
      <div className={styles.floorBar}>
        <div
          className={styles.floorViewport}
          role="group"
          aria-label={hero.floor.label}
        >
          <div className={styles.floorRail}>
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                className={styles.floorGroup}
                aria-hidden={copy === 1 || undefined}
              >
                {items.map((item) => (
                  <li key={`${copy}-${item.key}`} className={styles.floorItem}>
                    <HeroServiceIcon name={item.key} className={styles.floorIcon} />
                    <span className={styles.floorLabel}>{item.label}</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
