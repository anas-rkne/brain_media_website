'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import styles from './usp.module.css';

/* ------------------------------------------------------------------ */
/* Shared bits                                                        */
/* ------------------------------------------------------------------ */

/** The one accent, thinned into a tint the same way the reference does. */
const mix = (percent: number, base: string) =>
  `color-mix(in srgb, var(--usp-accent) ${percent}%, ${base})`;

function AccentTile({
  size,
  radius,
  children,
}: {
  size: number;
  radius: number;
  children: ReactNode;
}) {
  return (
    <div
      className={styles.accentTile}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: `linear-gradient(150deg, ${mix(72, '#fff')}, var(--usp-accent) 55%, ${mix(88, '#000')})`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 6px ${mix(
          60,
          '#000',
        )}, 0 10px 24px -8px ${mix(70, 'transparent')}`,
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Connect — a conveyor of disciplines, one mark in the middle.        */
/* ------------------------------------------------------------------ */

/* Six abstract discipline marks. Geometry is the reference's; the colour
   family is warmed so it sits beside the yellow instead of fighting it. */
const DISCIPLINES: ReactNode[] = [
  <svg key="a" viewBox="0 0 28 28" className={styles.icon}>
    <path
      d="M14 5 23 21H5z"
      fill="none"
      stroke="#e0a23c"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
  </svg>,
  <svg key="b" viewBox="0 0 28 28" className={styles.icon}>
    <circle cx="11" cy="14" r="6.5" fill="#a98f7a" />
    <circle cx="17" cy="14" r="6.5" fill="#c98f76" fillOpacity=".85" />
  </svg>,
  <svg key="c" viewBox="0 0 28 28" className={styles.icon}>
    <path
      d="M4 17c3.5-9 6.5-9 10 0s6.5 9 10 0"
      fill="none"
      stroke="#7e9c86"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>,
  <svg key="d" viewBox="0 0 28 28" className={styles.icon}>
    <circle
      cx="14"
      cy="14"
      r="8.5"
      fill="none"
      stroke="#f0c519"
      strokeWidth="2.4"
    />
    <circle cx="14" cy="14" r="3.4" fill="#f0c519" />
  </svg>,
  <svg key="e" viewBox="0 0 28 28" className={styles.icon}>
    <path
      d="M14 5v18M5 14h18"
      stroke="#c9bfa6"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  </svg>,
  <svg key="f" viewBox="0 0 28 28" className={styles.icon}>
    <rect x="6" y="6" width="7" height="7" rx="2" fill="#c8674a" />
    <rect
      x="15"
      y="6"
      width="7"
      height="7"
      rx="2"
      fill="#c8674a"
      fillOpacity=".55"
    />
    <rect
      x="6"
      y="15"
      width="7"
      height="7"
      rx="2"
      fill="#c8674a"
      fillOpacity=".55"
    />
    <rect x="15" y="15" width="7" height="7" rx="2" fill="#c8674a" />
  </svg>,
];

const TILE = 52;
const STEP = 92;
const COUNT = DISCIPLINES.length;

export function ConnectArt() {
  const items = [...DISCIPLINES, ...DISCIPLINES, ...DISCIPLINES, ...DISCIPLINES];
  const mask =
    'linear-gradient(90deg, transparent 0%, #000 18%, #000 calc(50% - 68px), transparent calc(50% - 58px), transparent calc(50% + 58px), #000 calc(50% + 68px), #000 82%, transparent 100%)';

  return (
    <div className={styles.fill}>
      <div
        className={styles.trackMask}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        <div
          className={styles.trackViewport}
          style={{
            marginLeft: -(COUNT * STEP + TILE / 2),
            marginTop: -TILE / 2,
          }}
        >
          <div
            className={`${styles.track} ${styles.anim}`}
            style={{ gap: STEP - TILE }}
          >
            {items.map((icon, i) => (
              <div
                key={i}
                className={styles.tile}
                style={{ width: TILE, height: TILE }}
              >
                {icon}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.hub}>
        <span
          className={`${styles.haloOuter} ${styles.anim}`}
          style={{ background: mix(12, 'transparent') }}
        />
        <span
          className={`${styles.haloInner} ${styles.anim}`}
          style={{ background: mix(22, 'transparent') }}
        />
        <AccentTile size={84} radius={24}>
          <img src="/brand/brain-mark.svg" alt="" className={styles.hubMark} />
        </AccentTile>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gauge — the strategy readout.                                      */
/* ------------------------------------------------------------------ */

const GAUGE = { cx: 130, cy: 132, r: 92, segments: 5 };

/**
 * Trig lands a hair apart between the server and the browser, and those
 * floats are stringified straight into `path d`. Three decimals is well
 * below a pixel at this scale and keeps both renders byte-identical, so
 * hydration never sees a mismatched path.
 */
const round3 = (n: number) => Math.round(n * 1000) / 1000;

function gaugePoint(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  return [
    round3(GAUGE.cx + radius * Math.cos(rad)),
    round3(GAUGE.cy + radius * Math.sin(rad)),
  ];
}

/** Ease-out tween for the needle, mirroring the reference's rAF loop. */
function useTween(target: number, duration = 1000) {
  const [value, setValue] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    const start = performance.now();
    let frame = 0;

    const step = (now: number) => {
      const raw = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - raw, 3);
      const next = from + (target - from) * eased;
      current.current = next;
      setValue(next);
      if (raw < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

export function GaugeArt({
  value,
  live,
  readout,
}: {
  value: number;
  live: string;
  readout: string;
}) {
  const shown = useTween(value);
  const span = 180 / GAUGE.segments;
  const mask = 'linear-gradient(to bottom, #000 62%, transparent 98%)';

  const segmentColors = [
    mix(62, '#1c1708'),
    mix(80, '#1c1708'),
    'var(--usp-accent)',
    mix(82, '#fff'),
    mix(62, '#fff'),
  ];

  return (
    <div className={styles.fill}>
      <div className={styles.gaugeLive}>
        <span className={styles.dotWrap}>
          <span
            className={`${styles.dotPing} ${styles.anim}`}
            style={{ background: 'var(--usp-accent)' }}
          />
          <span
            className={styles.dotCore}
            style={{ background: 'var(--usp-accent)' }}
          />
        </span>
        {live}
      </div>

      <div
        className={styles.gaugeChip}
        style={{
          color: mix(70, 'var(--bm-ink)'),
          background: mix(14, 'transparent'),
        }}
      >
        {readout}
      </div>

      <div
        className={styles.gaugeWrap}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        <svg
          viewBox="0 0 260 150"
          className={styles.gaugeSvg}
          aria-hidden="true"
        >
          {segmentColors.map((color, i) => {
            const from = 180 + i * span + 1.2;
            const to = 180 + (i + 1) * span - 1.2;
            const [x1, y1] = gaugePoint(from, GAUGE.r);
            const [x2, y2] = gaugePoint(to, GAUGE.r);
            const lit = value * GAUGE.segments > i + 0.15;

            return (
              <path
                key={i}
                d={`M${x1} ${y1} A${GAUGE.r} ${GAUGE.r} 0 0 1 ${x2} ${y2}`}
                fill="none"
                strokeWidth="30"
                style={{
                  stroke: color,
                  opacity: lit ? 1 : 0.26,
                  transition: 'opacity .7s ease',
                }}
              />
            );
          })}

          <path
            d={`M${GAUGE.cx - 70} ${GAUGE.cy} A70 70 0 0 1 ${GAUGE.cx + 70} ${GAUGE.cy} Z`}
            fill="var(--usp-muted-fill)"
            stroke="var(--usp-line-strong)"
            strokeWidth="1"
          />

          {Array.from({ length: 13 }, (_, i) => {
            const [x1, y1] = gaugePoint(180 + i * 15, 62);
            const [x2, y2] = gaugePoint(180 + i * 15, i % 3 === 0 ? 54 : 58);

            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="currentColor"
                strokeOpacity={i % 3 === 0 ? 0.35 : 0.18}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            );
          })}

          <path
            d={`M${GAUGE.cx - 36} ${GAUGE.cy} A36 36 0 0 1 ${GAUGE.cx + 36} ${GAUGE.cy} Z`}
            fill="var(--usp-card)"
            stroke="var(--usp-line-strong)"
            strokeWidth="1"
          />

          <g transform={`translate(${GAUGE.cx} ${GAUGE.cy})`}>
            <g
              style={{
                transform: `rotate(${-90 + shown * 180}deg)`,
                transition: 'transform 1.25s cubic-bezier(.3,1.5,.5,1)',
                filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.28))',
              }}
            >
              <path
                d="M-4.5 0 L-1 -84 Q0 -87 1 -84 L4.5 0 Z"
                fill="currentColor"
                fillOpacity=".88"
              />
            </g>
            <circle
              r="9"
              fill="var(--usp-card)"
              stroke="currentColor"
              strokeOpacity=".8"
              strokeWidth="3"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Action — one press, delivered.                                     */
/* ------------------------------------------------------------------ */

export function ActionArt({ label }: { label: string }) {
  return (
    <div className={styles.actionArt}>
      <span
        className={`${styles.actionGlow} ${styles.anim}`}
        style={{ background: mix(48, 'transparent') }}
      />

      <div className={styles.actionWrap}>
        <span className={`${styles.ripple} ${styles.anim}`} />

        <div
          className={`${styles.actionBtn} ${styles.anim}`}
          style={{
            background: `linear-gradient(180deg, ${mix(86, '#fff')}, ${mix(90, '#000')})`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,.45), inset 0 -1px 0 rgba(0,0,0,.12), 0 10px 22px -8px ${mix(
              85,
              'transparent',
            )}`,
          }}
        >
          <svg
            viewBox="0 0 20 20"
            className={styles.actionIcon}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <rect x="3.5" y="2.5" width="13" height="15" rx="2.5" />
            <path d="M7 7h6M7 10.5h6M7 14h3.5" strokeLinecap="round" />
          </svg>
          {label}
        </div>

        <svg
          viewBox="0 0 24 24"
          className={`${styles.cursor} ${styles.anim}`}
          aria-hidden="true"
        >
          <path
            d="M4 2.5 19.5 11l-6.8 1.9L10 19.8z"
            fill="var(--bm-ink)"
            stroke="var(--usp-card)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Assets — value compounding out of the vault.                       */
/* ------------------------------------------------------------------ */

const COINS = [
  { x: -136, y: -86, size: 40, color: '#e0a23c', glyph: '$', r: -12, d: 4.6 },
  { x: -84, y: -138, size: 34, color: '#7e9c86', glyph: '€', r: 8, d: 5.4 },
  { x: -26, y: -124, size: 46, color: 'accent', glyph: '%', r: -4, d: 5 },
  { x: 36, y: -154, size: 38, color: '#c8674a', glyph: '¥', r: 10, d: 4.2 },
  { x: 88, y: -120, size: 42, color: '#9a7e8a', glyph: '£', r: -8, d: 5.8 },
  { x: 140, y: -96, size: 34, color: '#6f6a60', glyph: '#', r: 14, d: 4.9 },
];

export function AssetsArt({ seen }: { seen: boolean }) {
  const rawId = useId();
  const gradientId = `usp-vault-${rawId.replace(/:/g, '')}`;
  const mask = 'linear-gradient(to bottom, #000 70%, transparent 100%)';

  return (
    <div
      className={styles.assetsMask}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      <div className={`${styles.vaultGlow} ${styles.anim}`}>
        <span className={styles.glowA} style={{ background: mix(20, 'transparent') }} />
        <span className={styles.glowB} style={{ background: mix(26, 'transparent') }} />
        <span className={styles.glowC} />
      </div>

      <div className={styles.coins}>
        {COINS.map((coin, i) => {
          const color =
            coin.color === 'accent' ? 'var(--usp-accent)' : coin.color;

          return (
            <div
              key={coin.glyph}
              className={styles.coinOuter}
              data-bf-enter
              style={{
                left: coin.x - coin.size / 2,
                top: coin.y - coin.size / 2,
                width: coin.size,
                height: coin.size,
                opacity: seen ? 1 : 0,
                transform: seen
                  ? 'translate(0, 0) scale(1)'
                  : `translate(${-coin.x * 0.8}px, ${-coin.y - 10}px) scale(.25)`,
                transition: `transform .95s cubic-bezier(.3,1.45,.5,1) ${
                  0.35 + i * 0.09
                }s, opacity .4s ease ${0.35 + i * 0.09}s`,
              }}
            >
              <div
                className={`${styles.coinInner} ${styles.anim}`}
                style={
                  {
                    '--bf-r': `${coin.r}deg`,
                    '--coin-d': `${coin.d}s`,
                    '--coin-delay': `${-i * 0.7}s`,
                    fontSize: coin.size * 0.46,
                    background: `radial-gradient(circle at 32% 26%, color-mix(in srgb, ${color} 70%, #fff), ${color} 58%, color-mix(in srgb, ${color} 78%, #000))`,
                  } as CSSProperties
                }
              >
                {coin.glyph}
              </div>
            </div>
          );
        })}
      </div>

      <svg
        viewBox="0 0 240 132"
        className={styles.vaultSvg}
        stroke="currentColor"
        strokeOpacity=".14"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity=".015" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".1" />
          </linearGradient>
        </defs>

        <path d="M52 30h136l10 18H42z" fill="var(--usp-card)" />
        <path d="M52 30h136l10 18H42z" fill="#000" fillOpacity=".14" />

        <path d="M42 48 16 40l12-20 24 10z" fill="var(--usp-card)" />
        <path d="M42 48 16 40l12-20 24 10z" fill="currentColor" fillOpacity=".04" />

        <path d="M198 48l28-14-14-20-24 16z" fill="var(--usp-card)" />
        <path d="M198 48l28-14-14-20-24 16z" fill="currentColor" fillOpacity=".03" />

        <rect x="42" y="48" width="156" height="86" fill="var(--usp-card)" />
        <rect x="42" y="48" width="156" height="86" fill={`url(#${gradientId})`} />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Flow — the local market wired back to the mark.                    */
/* ------------------------------------------------------------------ */

const FLOW_PATHS = [
  {
    chip: { x: 26, y: 50, w: 100, color: '#e0a23c' },
    d: 'M126 62H150Q160 62 160 72V84Q160 94 170 94H196',
    dot: [126, 62],
  },
  {
    chip: { x: 316, y: 26, w: 108, color: '#d07a45' },
    d: 'M316 38H300Q290 38 290 48V78Q290 88 280 88H264',
    dot: [316, 38],
  },
  {
    chip: { x: 352, y: 96, w: 84, color: '#7e9c86' },
    d: 'M352 108H264',
    dot: [352, 108],
  },
  {
    chip: { x: 328, y: 160, w: 86, color: '#9a7e8a' },
    d: 'M328 172H300Q290 172 290 162V138Q290 128 280 128H264',
    dot: [328, 172],
  },
  {
    chip: { x: 58, y: 150, w: 66, color: '#c8674a' },
    d: 'M124 162H150Q160 162 160 152V132Q160 122 170 122H196',
    dot: [124, 162],
  },
  { d: 'M150 20H220Q230 20 230 30V74', dot: [150, 20] },
  { d: 'M84 108H196', dot: [84, 108] },
];

export function FlowArt({ labels }: { labels: readonly string[] }) {
  const rawId = useId();
  const gradientId = `usp-flow-${rawId.replace(/:/g, '')}`;

  return (
    <div className={styles.flowArt}>
      <svg viewBox="0 0 460 210" className={styles.flowSvg} aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={mix(72, '#fff')} />
            <stop offset=".55" stopColor="var(--usp-accent)" />
            <stop offset="1" stopColor={mix(88, '#000')} />
          </linearGradient>
        </defs>

        {FLOW_PATHS.map((path, i) => (
          <g key={`path-${i}`}>
            <path
              d={path.d}
              fill="none"
              stroke="currentColor"
              strokeOpacity=".16"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d={path.d}
              fill="none"
              pathLength={100}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="11 100"
              stroke="var(--usp-accent)"
              className={`${styles.flowDash} ${styles.anim}`}
              style={
                {
                  '--dash-d': `${2.6 + (i % 3) * 0.5}s`,
                  '--dash-delay': `${-i * 0.55}s`,
                } as CSSProperties
              }
            />
            <circle
              cx={path.dot[0]}
              cy={path.dot[1]}
              r="3"
              fill="var(--usp-card)"
              stroke="currentColor"
              strokeOpacity=".3"
              strokeWidth="1.5"
            />
          </g>
        ))}

        {FLOW_PATHS.map((path, i) => {
          if (!path.chip) return null;
          const { chip } = path;

          return (
            <g key={`chip-${i}`}>
              <rect
                x={chip.x}
                y={chip.y}
                width={chip.w}
                height="24"
                rx="12"
                fill="var(--usp-card)"
              />
              <rect
                x={chip.x}
                y={chip.y}
                width={chip.w}
                height="24"
                rx="12"
                fill={chip.color}
                fillOpacity=".16"
              />
              <text
                className={styles.flowChipText}
                x={chip.x + chip.w / 2}
                y={chip.y + 12.5}
                textAnchor="middle"
                dominantBaseline="central"
                style={{
                  fill: `color-mix(in srgb, ${chip.color} 62%, var(--bm-ink))`,
                }}
              >
                {labels[i]}
              </text>
            </g>
          );
        })}

        <rect
          x="184"
          y="62"
          width="92"
          height="92"
          rx="26"
          fill={mix(18, 'transparent')}
          className={`${styles.svgOrigin} ${styles.flowHalo} ${styles.anim}`}
        />

        <rect
          x="196"
          y="74"
          width="68"
          height="68"
          rx="19"
          fill={`url(#${gradientId})`}
        />
        <rect
          x="196.5"
          y="74.5"
          width="67"
          height="67"
          rx="18.5"
          fill="none"
          stroke="#fff"
          strokeOpacity=".4"
        />

        <foreignObject x="196" y="74" width="68" height="68">
          <div className={styles.flowCenter}>
            <img src="/brand/brain-mark.svg" alt="" className={styles.flowMark} />
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}
