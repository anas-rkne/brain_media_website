'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import type { WorkProjectCopy } from '@/lib/i18n';
import type { WorkProject, WorkSlug } from '@/lib/work';
import WorkCard from './WorkCard';
import styles from './work.module.css';

type Props = {
  projects: readonly WorkProject[];
  copies: Readonly<Record<WorkSlug, WorkProjectCopy>>;
  scopeLabel: string;
  visit: string;
};

/** How long each burst holds the `data-glitch` attribute, in ms. */
const HOLD = 400;
const HOLD_STRONG = 640;

/**
 * The wall itself. Layout is plain CSS; this component only runs the glitch:
 * one random card per burst (never the same card twice in a row), roughly
 * every 3.2–4.8s, with the occasional stronger double burst. Off-screen,
 * hidden tabs and `prefers-reduced-motion` all stop it.
 */
export default function WorkWall({ projects, copies, scopeLabel, visit }: Props) {
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-work-card]'));
    if (cards.length < 2) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timers = new Set<number>();

    let visible = false;
    let disposed = false;
    let timer = 0;
    let last = -1;

    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
      return id;
    };

    const stop = () => {
      if (timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
    };

    const clearAll = () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };

    const fire = (card: HTMLElement, strong: boolean) => {
      delete card.dataset.glitch;
      /* Restart the animation even when the same card is hit again quickly. */
      void card.offsetWidth;
      card.dataset.glitch = strong ? 'strong' : 'on';

      later(
        () => {
          delete card.dataset.glitch;
        },
        strong ? HOLD_STRONG : HOLD,
      );
    };

    const pick = () => {
      let index = Math.floor(Math.random() * cards.length);
      if (index === last) {
        index = (index + 1 + Math.floor(Math.random() * (cards.length - 1))) % cards.length;
      }
      last = index;
      return cards[index];
    };

    const schedule = (delay: number) => {
      stop();
      timer = window.setTimeout(run, delay);
    };

    const run = () => {
      timer = 0;
      if (disposed) return;

      if (!visible || document.hidden || reduced.matches) {
        schedule(1800);
        return;
      }

      const card = pick();
      const strong = Math.random() < 0.16;
      fire(card, strong);

      /* Now and then the card glitches twice, a beat apart. */
      if (strong) {
        later(
          () => {
            if (!disposed && visible && !document.hidden) fire(card, false);
          },
          HOLD_STRONG + 90,
        );
      }

      schedule(3200 + Math.random() * 1600);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          if (!timer && !reduced.matches && !document.hidden) {
            schedule(1300 + Math.random() * 1200);
          }
        } else {
          stop();
        }
      },
      { threshold: 0.05 },
    );

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else if (visible && !reduced.matches) {
        schedule(1300 + Math.random() * 1200);
      }
    };

    const onReducedChange = () => {
      if (reduced.matches) stop();
      else if (visible && !document.hidden) schedule(1300 + Math.random() * 1200);
    };

    observer.observe(grid);
    document.addEventListener('visibilitychange', onVisibility);
    reduced.addEventListener('change', onReducedChange);

    return () => {
      disposed = true;
      stop();
      clearAll();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener('change', onReducedChange);
      cards.forEach((card) => {
        delete card.dataset.glitch;
      });
    };
  }, []);

  return (
    <div ref={gridRef} className={styles.grid}>
      {/* Isolates the red and cyan channels the ghost layers are tinted with. */}
      <svg className={styles.filters} aria-hidden="true" focusable="false">
        <defs>
          <filter id="work-channel-r" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            />
          </filter>
          <filter id="work-channel-c" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>

      {projects.map((project, i) => (
        <div
          key={project.slug}
          className={styles.slot}
          data-reveal="up"
          style={{ '--reveal-delay': `${i * 0.06}s` } as CSSProperties}
        >
          <WorkCard
            project={project}
            copy={copies[project.slug]}
            index={i + 1}
            scopeLabel={scopeLabel}
            visit={visit}
          />
        </div>
      ))}
    </div>
  );
}
