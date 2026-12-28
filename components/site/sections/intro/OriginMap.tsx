'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import styles from './intro.module.css';

type Intro = Dictionary['intro'];

/** Real UAE outline, projected from coordinates onto a 510 × 400 plate. */
const UAE_PATH =
  'M40 202.7L47 199.6L55.9 198.4L58.2 209L59.2 222.9L75 216.5L92 211.2L110 209.3L129 208.8L150 208.2L170 209.4L190 211.2L210 211.8L230 211.4L247 212.4L256.8 213.8L270 208.2L281 202.4L290 195.3L298 186.5L306 175.8L312 165.5L317.9 153.4L330 142.4L343 131.2L356 120L369 108L384.5 96.2L396 85L408 74L419 62.5L430 51.5L440.9 41.2L446 45.5L451.5 53L457.9 71.6L461 86L464.5 104L467.5 123L470 142.1L456 140L444 142.2L432 140.4L424.4 142.5L422 155L419.5 171L417.8 187L417.1 200.6L424.5 206.2L432.9 213L424 218L414 223L403 226.5L392.5 230.6L392.2 243L391.6 255L392.3 267.1L381 280L372 292L366.2 304L365 318L364 329L363.9 340L358 347.5L350 354L345.9 358.8L322 355L298 350.5L275 347L252 343.4L228 339.2L205 334.8L181 330.4L157 326.2L133 321.8L110 317.8L93 314.8L77.6 313.8L68 293L59 271L51 249L45 232.5L43.4 223.4L41 213L40 202.7Z';

/** Abu Dhabi on the projected plate. */
const ORIGIN: readonly [number, number] = [290, 195.3];

type Point = readonly [number, number];

type Route = {
  id: string;
  d: string;
  pad: Point;
};

/**
 * Manhattan trace with 45° chamfered corners. Waypoints are cut at every
 * bend so the runs read as PCB copper, not freehand wire.
 */
function pcbPath(points: readonly Point[], cut = 6) {
  const round = (value: number) => Math.round(value * 10) / 10;
  let d = `M${round(points[0][0])} ${round(points[0][1])}`;

  for (let index = 1; index < points.length - 1; index += 1) {
    const [px, py] = points[index - 1];
    const [cx, cy] = points[index];
    const [nx, ny] = points[index + 1];
    const l1 = Math.hypot(cx - px, cy - py);
    const l2 = Math.hypot(nx - cx, ny - cy);
    const c = Math.min(cut, l1 / 2, l2 / 2);
    const ux = (cx - px) / l1;
    const uy = (cy - py) / l1;
    const vx = (nx - cx) / l2;
    const vy = (ny - cy) / l2;
    d += `L${round(cx - ux * c)} ${round(cy - uy * c)}L${round(cx + vx * c)} ${round(cy + vy * c)}`;
  }

  const last = points[points.length - 1];
  return `${d}L${round(last[0])} ${round(last[1])}`;
}

/**
 * One pad per emirate, fanned north-east of Abu Dhabi along the Gulf coast so
 * no two traces cross. The 45° Dubai–Ras Al Khaimah bus is the trunk; Sharjah,
 * Ajman and Umm Al Quwain drop off it on short vertical stubs, and Fujairah
 * branches east along the lower bus.
 */
const ROUTES: readonly Route[] = [
  {
    id: 'dubai',
    d: pcbPath([
      [290, 195.3],
      [302, 195.3],
      [362, 135.3],
    ]),
    pad: [362, 135.3],
  },
  {
    id: 'sharjah',
    d: pcbPath([
      [290, 195.3],
      [302, 195.3],
      [384, 113.3],
      [384, 126],
    ]),
    pad: [384, 126],
  },
  {
    id: 'ajman',
    d: pcbPath([
      [290, 195.3],
      [302, 195.3],
      [398, 99.3],
      [398, 114],
    ]),
    pad: [398, 114],
  },
  {
    id: 'umm-al-quwain',
    d: pcbPath([
      [290, 195.3],
      [302, 195.3],
      [411, 86.3],
      [411, 100],
    ]),
    pad: [411, 100],
  },
  {
    id: 'ras-al-khaimah',
    d: pcbPath([
      [290, 195.3],
      [302, 195.3],
      [423, 74.3],
    ]),
    pad: [423, 74.3],
  },
  {
    id: 'fujairah',
    d: pcbPath([
      [290, 195.3],
      [326, 171.3],
      [399, 171.3],
      [399, 136.3],
      [439, 136.3],
      [447, 128.3],
    ]),
    pad: [447, 128.3],
  },
];

const JUNCTIONS: readonly Point[] = [
  [326, 171.3],
  [384, 113.3],
  [398, 99.3],
  [411, 86.3],
];

type Sample = { el: Element; pts: number[] };
type ActiveEl = Element | null;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export default function OriginMap({
  intro,
  locale,
}: {
  intro: Intro;
  locale: Locale;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const originRef = useRef<SVGGElement>(null);
  const samplesRef = useRef<Sample[]>([]);
  const activeRef = useRef<ActiveEl>(null);
  const rafRef = useRef(0);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);

  const isAr = locale === 'ar';

  /* Sample every trace once so hovering can light the nearest one. */
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const groups = Array.from(
      svg.querySelectorAll<SVGGElement>('[data-trace-group]'),
    ).filter((group) => group.dataset.traceGroup !== 'origin');

    samplesRef.current = groups.map((el) => {
      const path = el.querySelector<SVGPathElement>('[data-trace-path]');
      if (!path) return { el, pts: [] };
      const length = path.getTotalLength();
      const steps = Math.max(2, Math.ceil(length / 4));
      const pts: number[] = [];
      for (let index = 0; index <= steps; index += 1) {
        const point = path.getPointAtLength((length * index) / steps);
        pts.push(point.x, point.y);
      }
      return { el, pts };
    });

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      activeRef.current?.classList.remove(styles.isActive);
      activeRef.current = null;
    };
  }, []);

  const clearProbe = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    pointerRef.current = null;
    activeRef.current?.classList.remove(styles.isActive);
    activeRef.current = null;
  };

  const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.pointerType !== 'mouse') return;
    pointerRef.current = { x: event.clientX, y: event.clientY };
    if (rafRef.current) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const svg = svgRef.current;
      const pointer = pointerRef.current;
      if (!svg || !pointer) return;

      const rect = svg.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;

      const x = clamp(((pointer.x - rect.left) / rect.width) * 510, 0, 510);
      const y = clamp(((pointer.y - rect.top) / rect.height) * 400, 0, 400);

      const origin = originRef.current;
      let best: Element | null = null;

      if (origin && Math.hypot(x - ORIGIN[0], y - ORIGIN[1]) < 17) {
        best = origin;
      } else {
        let bestDistance = 14 * 14;
        for (const sample of samplesRef.current) {
          const pts = sample.pts;
          for (let index = 0; index < pts.length; index += 2) {
            const dx = x - pts[index];
            const dy = y - pts[index + 1];
            const distance = dx * dx + dy * dy;
            if (distance < bestDistance) {
              bestDistance = distance;
              best = sample.el;
            }
          }
        }
      }

      if (best !== activeRef.current) {
        activeRef.current?.classList.remove(styles.isActive);
        best?.classList.add(styles.isActive);
        activeRef.current = best;
      }
    });
  };

  return (
    <figure className={styles.figure}>
      <svg
        ref={svgRef}
        className={styles.map}
        viewBox="0 0 510 400"
        role="img"
        aria-label={intro.mapLabel}
        onPointerMove={handlePointerMove}
        onPointerLeave={clearProbe}
        onPointerCancel={clearProbe}
      >
        <defs>
          <clipPath id="intro-land-clip">
            <path d={UAE_PATH} />
          </clipPath>
          <pattern
            id="intro-hatch"
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              className={styles.hatchLine}
              x1="0"
              y1="0"
              x2="0"
              y2="7"
            />
          </pattern>
          <mask
            id="intro-wipe"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="510"
            height="400"
          >
            <circle
              className={styles.wipeDisc}
              cx={ORIGIN[0]}
              cy={ORIGIN[1]}
              r="380"
              fill="#ffffff"
            />
          </mask>
        </defs>

        {/* The plate wipes outward from Abu Dhabi via the mask above. */}
        <g mask="url(#intro-wipe)" aria-hidden="true">
          <path className={styles.coastGlow} d={UAE_PATH} />
          <path className={styles.land} d={UAE_PATH} />
          <rect
            className={styles.hatch}
            x="0"
            y="0"
            width="510"
            height="400"
            fill="url(#intro-hatch)"
            clipPath="url(#intro-land-clip)"
          />

          {ROUTES.map((route, index) => (
            <g
              key={route.id}
              className={styles.traceGroup}
              data-trace-group={index}
              style={{ '--i': index } as CSSProperties}
            >
              <path
                className={styles.trace}
                data-trace-path
                d={route.d}
              />
              <path
                className={styles.flow}
                d={route.d}
                pathLength={100}
              />
              <g
                transform={`translate(${route.pad[0]} ${route.pad[1]})`}
              >
                <g className={styles.pad}>
                  <circle className={styles.padOuter} r="4.4" />
                  <circle className={styles.padInner} r="1.5" />
                </g>
              </g>
            </g>
          ))}

          {JUNCTIONS.map(([x, y]) => (
            <circle
              key={`${x}-${y}`}
              className={styles.junction}
              cx={x}
              cy={y}
              r="2.3"
            />
          ))}

          <g
            ref={originRef}
            className={styles.origin}
            data-trace-group="origin"
            transform={`translate(${ORIGIN[0]} ${ORIGIN[1]})`}
          >
            <circle className={`${styles.pulse} ${styles.pulseA}`} r="11" />
            <circle className={`${styles.pulse} ${styles.pulseB}`} r="11" />
            <path
              className={styles.originTicks}
              d="M-15 0H-10M10 0H15M0 -15V-10M0 10V15"
            />
            <circle className={styles.originRing} r="8.6" />
            <circle className={styles.originCore} r="4.9" />
            <circle className={styles.originHole} r="2" />
          </g>
        </g>

        {/* Abu Dhabi callout sits over the Gulf, outside the wipe mask. */}
        <g className={`${styles.anno} ${styles.annoLabel}`} aria-hidden="true">
          <path
            className={styles.leader}
            d="M290 195.3L254 159.3H196"
          />
          <text
            className={styles.mapLabel}
            x={isAr ? 254 : 196}
            y="150"
            textAnchor={isAr ? 'end' : 'start'}
          >
            {intro.location.node}
          </text>
        </g>
      </svg>
    </figure>
  );
}
