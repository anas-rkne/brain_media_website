'use client';

import type { CSSProperties } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import styles from './services.module.css';

/**
 * The five traces from the compact Brain mark down to the top-centre of each
 * card in the single row.
 *
 * Why this measures the DOM instead of using a 0–100 viewBox:
 * a stretched viewBox (preserveAspectRatio="none") changes the aspect ratio of
 * every coordinate, so a 45° turn stops being 45° and a circle of radius 1.5
 * becomes an oval. Measuring gives us a user space of exactly 1 unit per CSS
 * pixel, so the chamfered 90° runs and the signal dots stay true at any width.
 *
 * Route grammar: fan out of the lower ring arc on the side of the card, drop
 * to a staggered horizontal lane (outer cards turn higher than inner cards so
 * no two traces ever cross), run horizontally above the row, then chamfer down
 * into the card. Mirrors automatically for RTL because the lanes are assigned
 * by the cards' actual x positions.
 */

type Wire = { k: number; d: string };

const CUT = 9;
/* Lane offsets above the card row: inner pair turns lower than the outer pair. */
const LANE_INNER = 30;
const LANE_STEP = 22;

function round(value: number) {
  return Math.round(value * 10) / 10;
}

function route(sx: number, sy: number, lane: number, ex: number, ey: number) {
  const dx = Math.sign(ex - sx);

  // Single column: the trace drops straight into a card that sits under the chip.
  if (dx === 0 || Math.abs(ex - sx) < CUT * 2) {
    return `M${round(sx)} ${round(sy)}L${round(ex)} ${round(ey)}`;
  }

  const dy1 = Math.sign(lane - sy);
  const dy2 = Math.sign(ey - lane);
  const spanX = Math.abs(ex - sx);

  const c1 = Math.min(CUT, Math.abs(lane - sy) * 0.5, spanX * 0.5);
  const c2 = Math.min(CUT, Math.abs(ey - lane) * 0.5, spanX * 0.5);

  return [
    `M${round(sx)} ${round(sy)}`,
    `L${round(sx)} ${round(lane - dy1 * c1)}`,
    `L${round(sx + dx * c1)} ${round(lane)}`,
    `L${round(ex - dx * c2)} ${round(lane)}`,
    `L${round(ex)} ${round(lane + dy2 * c2)}`,
    `L${round(ex)} ${round(ey)}`,
  ].join('');
}

export default function ServiceWires() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState<{ w: number; h: number; wires: Wire[] } | null>(
    null,
  );
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);

    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    const host = svg?.parentElement;
    if (!svg || !host) return;

    let frame = 0;
    let cancelled = false;

    const measure = () => {
      frame = 0;
      if (cancelled) return;

      const base = svg.getBoundingClientRect();
      if (base.width < 2 || base.height < 2) return;

      const processor = host.querySelector<HTMLElement>('[data-processor]');
      const nodes = Array.from(
        host.querySelectorAll<HTMLElement>('[data-node]'),
      );
      if (!processor || nodes.length === 0) return;

      const rect = processor.getBoundingClientRect();
      const cx = rect.left - base.left + rect.width / 2;
      const cy = rect.top - base.top + rect.height / 2;
      const hub = Math.min(rect.width, rect.height) * 0.42;

      const targets = nodes.map((node) => {
        const r = node.getBoundingClientRect();
        return {
          ex: r.left - base.left + r.width / 2,
          ey: r.top - base.top,
        };
      });

      // Rank each card left-to-right so outer cards take the outer lanes and
      // the centre card drops straight down from the bottom of the ring.
      const order = targets
        .map((_, i) => i)
        .sort((a, b) => targets[a].ex - targets[b].ex);
      const rank = new Array<number>(nodes.length).fill(0);
      order.forEach((cardIndex, pos) => {
        rank[cardIndex] = pos - (nodes.length - 1) / 2;
      });

      const wires = targets.map(({ ex, ey }, k) => {
        const dist = Math.abs(rank[k]);
        let sx: number;
        let sy: number;
        let lane: number;

        if (dist < 0.5) {
          sx = cx;
          sy = cy + hub * 0.96;
          lane = ey - LANE_INNER * 0.5;
        } else {
          const side = rank[k] < 0 ? -1 : 1;
          const step = Math.min(2, dist);
          sx = cx + side * hub * (0.26 + 0.2 * (step - 1));
          sy = cy + hub * (0.93 - 0.1 * step);
          lane = ey - (LANE_INNER + (step - 1) * LANE_STEP);
        }

        return { k, d: route(sx, sy, lane, ex, ey) };
      });

      const w = Math.round(base.width);
      const h = Math.round(base.height);

      setBox((previous) => {
        if (
          previous &&
          previous.w === w &&
          previous.h === h &&
          previous.wires.length === wires.length &&
          previous.wires.every((wire, i) => wire.d === wires[i].d)
        ) {
          return previous;
        }
        return { w, h, wires };
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(host);
    host
      .querySelectorAll('[data-processor], [data-node]')
      .forEach((element) => observer.observe(element));

    window.addEventListener('resize', schedule);
    document.fonts?.ready.then(schedule).catch(() => {});

    schedule();

    return () => {
      cancelled = true;
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className={styles.wires}
      viewBox={`0 0 ${box?.w ?? 100} ${box?.h ?? 100}`}
      preserveAspectRatio="xMidYMid meet"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
      focusable="false"
    >
      {box?.wires.map((wire) => (
        <g key={wire.k}>
          <path className={styles.wireBase} d={wire.d} />
          <path
            className={styles.wirePulse}
            d={wire.d}
            pathLength={100}
            style={{ '--k': wire.k } as CSSProperties}
          />
          {!reduced && (
            <g>
              <circle className={styles.dotHalo} cx="0" cy="0" r="5" />
              <circle className={styles.dotCore} cx="0" cy="0" r="1.5">
                <animateMotion
                  key={wire.d}
                  dur="4s"
                  begin={`${wire.k * 0.8}s`}
                  repeatCount="indefinite"
                  path={wire.d}
                />
              </circle>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}
