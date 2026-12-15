import styles from './introScene.module.css';

/**
 * The UAE outline, projected from real coordinates onto a 510 × 400 plate.
 * The fill stays invisible; the one-pixel stroke and the Abu Dhabi node do the
 * work. The particle field samples this exact path, so the dust silhouette can
 * never drift away from the drawn line.
 */
export default function UaeMap({ label }: { label: string }) {
  return (
    <svg
      className={styles.mapSvg}
      viewBox="0 0 510 400"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className={styles.mapLand}
        data-el="uae-outline"
        pathLength={1}
        d="M40 202.7L55.9 198.4L59.2 222.9L129 208.8L202.9 211.1L256.8 213.8L317.9 153.4L384.5 96.2L440.9 41.2L457.9 71.6L470 142.1L424.4 142.5L417.1 200.6L432.9 213L392.5 230.6L392.3 267.1L366.2 304L363.9 340L345.9 358.8L77.6 313.8L43.4 223.4L40 202.7Z"
      />

      <g className={styles.mapNode} data-el="map-node">
        <circle cx="292" cy="205" r="8" />
        <path d="M292 189v6M292 215v6M276 205h6M302 205h6" />
        <rect x="290" y="203" width="4" height="4" />
        <path d="M292 183v4" />
        <text className={styles.mapLabel} x="292" y="174" textAnchor="middle">
          {label}
        </text>
      </g>
    </svg>
  );
}
