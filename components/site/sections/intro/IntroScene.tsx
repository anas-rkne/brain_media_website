'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Dictionary } from '@/lib/i18n';
import DisciplineIcon from './DisciplineIcon';
import IntroCanvas from './IntroCanvas';
import UaeMap from './UaeMap';
import styles from './introScene.module.css';

type Intro = Dictionary['intro'];
type Mode = 'static' | 'full';

const OPENING_TITLE_ID = 'intro-opening-title';

const CHAPTERS = ['intro', 'integrated', 'direct', 'location', 'disciplines', 'system'] as const;
const CHAPTER_AT = [0, 0.18, 0.42, 0.58, 0.72, 0.9] as const;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export default function IntroScene({ intro }: { intro: Intro }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [mode, setMode] = useState<Mode>('static');

  useEffect(() => {
    const query = window.matchMedia(
      '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
    );
    const apply = () => setMode(query.matches ? 'full' : 'static');
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (mode !== 'full') return;
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);

    const element = (name: string) =>
      root.querySelector<HTMLElement>(`[data-el="${name}"]`);
    const elements = (name: string) =>
      Array.from(root.querySelectorAll<HTMLElement>(`[data-el="${name}"]`));

    let killed = false;
    let lastChapter = -1;

    const context = gsap.context(() => {
      const opening = element('opening');
      const openingTitle = element('opening-title');
      const openingFoot = element('opening-foot');
      const integrated = element('integrated');
      const columns = element('columns');
      const column = elements('column');
      const word = element('integrated-word');
      const slab = element('slab');
      const collapse = element('collapse');
      const lead = element('integrated-lead');
      const corridor = element('corridor');
      const corridorWorld = element('corridor-world');
      const wallLeft = element('wall-left');
      const wallRight = element('wall-right');
      const corridorWhole = element('corridor-whole');
      const location = element('location');
      const locationHead = element('location-head');
      const coords = element('coords');
      const locationMap = element('location-map');
      const mapOutline = element('uae-outline');
      const mapNode = element('map-node');
      const plates = element('plates');
      const plateTitle = element('plate-title');
      const plateCards = elements('plate-card');
      const poster = element('poster');
      const posterTop = element('poster-top');
      const posterTitle = element('poster-title');
      const posterTitleLines = posterTitle
        ? Array.from(posterTitle.querySelectorAll(':scope > span'))
        : [];
      const posterLead = element('poster-lead');
      const posterNote = element('poster-note');
      const posterMeta = element('poster-meta');
      const posterFoot = element('poster-foot');
      const hudBar = element('hud-bar');
      const hudIndex = element('hud-index');
      const hudName = element('hud-name');
      const hud = element('hud');

      const isRtl = window.getComputedStyle(root).direction === 'rtl';
      const dir = isRtl ? -1 : 1;

      const hudLabels = CHAPTERS.map((chapter) => intro.chapters[chapter]);

      const syncHud = (progress: number) => {
        let chapter = 0;
        for (let index = CHAPTER_AT.length - 1; index >= 0; index -= 1) {
          if (progress >= CHAPTER_AT[index]) {
            chapter = index;
            break;
          }
        }

        if (chapter === lastChapter) return;
        lastChapter = chapter;
        if (hudIndex) hudIndex.textContent = String(chapter).padStart(2, '0');
        if (hudName) hudName.textContent = hudLabels[chapter];
      };

      gsap.set(
        [integrated, corridor, location, plates, poster].filter(Boolean),
        { opacity: 0 },
      );
      if (opening) gsap.set(opening, { opacity: 1 });
      if (hudBar) gsap.set(hudBar, { scaleX: 0, transformOrigin: isRtl ? 'right' : 'left' });

      // GSAP only renders the first target of a staggered fromTo immediately;
      // later targets would show their base styles until their turn. Set every
      // entrance state up front so nothing pops in fully lit behind a scene.
      gsap.set(column, { opacity: 0, y: 56 });
      gsap.set(word, { opacity: 0, scale: 0.94 });
      gsap.set(slab, { xPercent: dir * -170, rotate: -11, opacity: 0 });
      gsap.set(lead, { opacity: 0, y: 24 });
      gsap.set(collapse, { scaleX: 0 });
      gsap.set(corridorWorld, { z: -240 });
      gsap.set(wallLeft, { xPercent: dir * -7, rotateY: dir * 44, opacity: 0 });
      gsap.set(wallRight, { xPercent: dir * 7, rotateY: dir * -44, opacity: 0 });
      gsap.set(corridorWhole, { opacity: 0, scale: 0.96, y: 20 });
      gsap.set(locationHead, { opacity: 0, y: -12 });
      gsap.set(coords, { opacity: 0, y: 26 });
      gsap.set(locationMap, { opacity: 0 });
      gsap.set(mapOutline, { strokeDashoffset: 1 });
      gsap.set(mapNode, { opacity: 0, scale: 0.72 });
      gsap.set(plateTitle, { opacity: 0, y: 22 });
      gsap.set(plateCards, { opacity: 0, y: 42 });
      gsap.set(posterTop, { opacity: 0, y: -10 });
      gsap.set(posterTitleLines, { opacity: 0, yPercent: 18 });
      gsap.set(
        [posterLead, posterNote, posterMeta, posterFoot].filter(Boolean),
        { opacity: 0, y: 16 },
      );

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          // The page applies a responsive CSS zoom in some locales; using
          // rendered geometry (`bottom bottom`) keeps the measured scroll
          // span in the same space as the sticky release point.
          end: 'bottom bottom',
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          const progress = timeline.progress();
          progressRef.current = progress;
          syncHud(progress);
        },
      });

      timeline.to({}, { duration: 1 }, 0);
      if (hudBar) timeline.to(hudBar, { scaleX: 1, duration: 1 }, 0);

      (
        window as unknown as { __introST?: () => unknown }
      ).__introST = () => {
        const trigger = timeline.scrollTrigger;
        return trigger
          ? {
              start: trigger.start,
              end: trigger.end,
              scroll: window.scrollY,
              progress: trigger.progress,
              height: root.offsetHeight,
            }
          : null;
      };

      // 00 — the title stays type until the scroll takes it apart.
      if (openingTitle) {
        timeline.to(
          openingTitle,
          { opacity: 0, scale: 1.035, yPercent: -2, duration: 0.05 },
          0.105,
        );
      }
      if (openingFoot) {
        timeline.to(openingFoot, { opacity: 0, y: 10, duration: 0.045 }, 0.085);
      }
      if (opening) {
        timeline.to(opening, { opacity: 0, duration: 0.04 }, 0.15);
      }

      // 01 — six columns, one passing slab, then a single yellow rule.
      if (integrated) {
        timeline.to(integrated, { opacity: 1, duration: 0.035 }, 0.185);
      }
      if (columns) {
        timeline.to(
          column,
          { opacity: 1, y: 0, duration: 0.075, stagger: 0.006 },
          0.19,
        );
      }
      if (word) {
        timeline.to(
          word,
          { opacity: 0.9, scale: 1, duration: 0.085 },
          0.2,
        );
      }
      if (slab) {
        timeline.to(
          slab,
          { xPercent: dir * 170, rotate: 9, opacity: 1, duration: 0.14 },
          0.22,
        );
        timeline.to(slab, { opacity: 0, duration: 0.03 }, 0.325);
      }
      if (lead) {
        timeline.to(lead, { opacity: 1, y: 0, duration: 0.07 }, 0.235);
      }
      if (collapse) {
        timeline.to(collapse, { scaleX: 1, duration: 0.05 }, 0.29);
      }
      if (columns) {
        timeline.to(
          column,
          { opacity: 0, y: -40, duration: 0.05, stagger: 0.004 },
          0.315,
        );
      }
      if (word) {
        timeline.to(word, { opacity: 0, duration: 0.05 }, 0.325);
      }
      if (lead) {
        timeline.to(lead, { opacity: 0, duration: 0.04 }, 0.35);
      }
      if (collapse) {
        timeline.to(collapse, { opacity: 0, duration: 0.03 }, 0.34);
      }
      if (integrated) {
        timeline.to(integrated, { opacity: 0, duration: 0.035 }, 0.39);
      }

      // 02 — two walls meet, then the note sits on one surface.
      if (corridor) {
        timeline.to(corridor, { opacity: 1, duration: 0.035 }, 0.4);
      }
      if (corridorWorld) {
        timeline.to(corridorWorld, { z: 0, duration: 0.15 }, 0.4);
      }
      if (wallLeft) {
        timeline.to(
          wallLeft,
          { xPercent: 0, rotateY: 4, opacity: 1, duration: 0.085 },
          0.405,
        );
      }
      if (wallRight) {
        timeline.to(
          wallRight,
          { xPercent: 0, rotateY: -4, opacity: 1, duration: 0.085 },
          0.405,
        );
      }
      timeline.to(
        [wallLeft, wallRight].filter(Boolean),
        { opacity: 0, duration: 0.035 },
        0.44,
      );
      if (corridorWhole) {
        timeline.to(
          corridorWhole,
          { opacity: 1, scale: 1, y: 0, duration: 0.065 },
          0.495,
        );
      }
      if (corridorWhole) {
        timeline.to(corridorWhole, { opacity: 0, y: -16, duration: 0.03 }, 0.545);
      }
      if (corridor) {
        timeline.to(corridor, { opacity: 0, duration: 0.03 }, 0.56);
      }

      // 03 — coordinates, the UAE outline and one node. The old discipline
      // row is gone; geography replaces the repetition.
      if (location) {
        timeline.to(location, { opacity: 1, duration: 0.035 }, 0.58);
      }
      if (locationHead) {
        timeline.to(
          locationHead,
          { opacity: 1, y: 0, duration: 0.04 },
          0.585,
        );
      }
      if (coords) {
        timeline.to(coords, { opacity: 1, y: 0, duration: 0.05 }, 0.59);
      }
      if (locationMap) {
        timeline.to(locationMap, { opacity: 1, duration: 0.055 }, 0.6);
      }
      if (mapOutline) {
        timeline.to(
          mapOutline,
          { strokeDashoffset: 0, duration: 0.1 },
          0.61,
        );
      }
      if (mapNode) {
        timeline.to(
          mapNode,
          { opacity: 1, scale: 1, duration: 0.045, transformOrigin: '50% 50%' },
          0.655,
        );
      }
      timeline.to(
        [locationHead, coords, locationMap].filter(Boolean),
        { opacity: 0, duration: 0.03 },
        0.682,
      );
      if (location) {
        timeline.to(location, { opacity: 0, duration: 0.025 }, 0.7);
      }

      // 04 — six disciplines as one row of marks, never a deck of cards.
      if (plates) {
        timeline.to(plates, { opacity: 1, duration: 0.03 }, 0.718);
      }
      if (plateTitle) {
        timeline.to(plateTitle, { opacity: 1, y: 0, duration: 0.05 }, 0.722);
      }
      timeline.to(
        plateCards,
        { opacity: 1, y: 0, duration: 0.06, stagger: 0.004 },
        0.728,
      );
      timeline.to(
        plateCards,
        { opacity: 0, y: -32, duration: 0.025, stagger: 0.003 },
        0.83,
      );
      if (plateTitle) {
        timeline.to(plateTitle, { opacity: 0, duration: 0.03 }, 0.83);
      }
      if (plates) {
        timeline.to(plates, { opacity: 0, duration: 0.02 }, 0.858);
      }

      // 05 — the poster settles. This block is the canonical, readable copy.
      // The particle mark is gone before the first title line becomes legible,
      // so no text ever sits over dust.
      if (poster) {
        timeline.to(poster, { opacity: 1, duration: 0.045 }, 0.915);
      }
      if (posterTop) {
        timeline.to(posterTop, { opacity: 1, y: 0, duration: 0.045 }, 0.92);
      }
      timeline.to(
        posterTitleLines,
        { opacity: 1, yPercent: 0, duration: 0.06, stagger: 0.012 },
        0.925,
      );
      timeline.to(
        [posterLead, posterNote, posterMeta, posterFoot].filter(Boolean),
        { opacity: 1, y: 0, duration: 0.05, stagger: 0.008 },
        0.932,
      );
      if (hud) {
        timeline.to(hud, { opacity: 0, duration: 0.03 }, 0.94);
      }

      const debugParam = new URLSearchParams(window.location.search).get('intro');
      const debug = debugParam === null ? null : Number.parseFloat(debugParam);

      if (debug !== null && Number.isFinite(debug)) {
        const value = clamp01(debug);
        timeline.scrollTrigger?.disable(false);
        timeline.progress(value);
        progressRef.current = value;
        syncHud(value);
      }

      document.fonts?.ready.then(() => {
        if (!killed) ScrollTrigger.refresh();
      });
    }, root);

    return () => {
      killed = true;
      context.revert();
      progressRef.current = 0;
    };
  }, [mode, intro]);

  const coordinateLine = intro.location.coordinates.join(' / ');

  return (
    <div ref={rootRef} className={styles.root} data-mode={mode}>
      <div className={styles.stage}>
        <div className={styles.grid} aria-hidden="true" />

        <div className={styles.hud} data-el="hud" aria-hidden="true">
          <span className={styles.hudIndex} data-el="hud-index">
            00
          </span>
          <span className={styles.hudTotal}>/ 05</span>
          <span className={styles.hudName} data-el="hud-name">
            {intro.chapters.intro}
          </span>
          <span className={styles.hudTrack}>
            <span className={styles.hudBar} data-el="hud-bar" />
          </span>
        </div>

        {mode === 'full' ? (
          <IntroCanvas
            key={intro.titleLead}
            className={styles.canvas}
            titleId={OPENING_TITLE_ID}
            progressRef={progressRef}
          />
        ) : null}

        {/* Scene 00 — typographic opening. Decorative duplicate of the poster. */}
        <div className={styles.opening} data-el="opening" aria-hidden="true">
          <p id={OPENING_TITLE_ID} className={styles.openingTitle} data-el="opening-title">
            <span>{intro.titleLead}</span>
            <span className={styles.accent}>{intro.titleAccent}</span>
          </p>
          <div className={styles.openingFoot} data-el="opening-foot">
            <span>{intro.wordmark}</span>
            <span>{coordinateLine}</span>
          </div>
        </div>

        {/* Scene 01 — integrated. */}
        <div
          className={`${styles.layer} ${styles.integrated}`}
          data-el="integrated"
          aria-hidden="true"
        >
          <div className={styles.columns} data-el="columns">
            {intro.disciplines.map((name, index) => (
              <div className={styles.column} data-el="column" key={name}>
                <span className={styles.columnIndex}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={styles.columnName}>{name}</span>
              </div>
            ))}
          </div>

          <p className={styles.integratedWord} data-el="integrated-word">
            {intro.leadParts.accent}
          </p>

          <div className={styles.slab} data-el="slab" />

          <span className={styles.collapse} data-el="collapse" />

          <p className={styles.integratedLead} data-el="integrated-lead">
            {intro.leadParts.before}
            <span className={styles.leadAccent}>{intro.leadParts.accent}</span>
            {intro.leadParts.after}
          </p>
        </div>

        {/* Scene 02 — the corridor. */}
        <div
          className={`${styles.layer} ${styles.corridor}`}
          data-el="corridor"
          aria-hidden="true"
        >
          <div className={styles.corridorWorld} data-el="corridor-world">
            <p className={`${styles.wall} ${styles.wallStart}`} data-el="wall-left">
              {intro.corridor.left}
            </p>
            <p className={`${styles.wall} ${styles.wallEnd}`} data-el="wall-right">
              {intro.corridor.right}
            </p>
            <div className={styles.corridorWhole} data-el="corridor-whole">
              <span className={styles.corridorMark} />
              <p>{intro.note}</p>
            </div>
          </div>
        </div>

        {/* Scene 03 — the UAE outline, drawn by hand, with one Abu Dhabi node. */}
        <div
          className={`${styles.layer} ${styles.location}`}
          data-el="location"
          aria-hidden="true"
        >
          <div className={styles.locationHead} data-el="location-head">
            <span>{intro.meta[0]?.term}</span>
            <span>{intro.location.city}</span>
          </div>

          <p className={styles.coords} data-el="coords">
            {intro.location.coordinates.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>

          <div className={styles.locationMap} data-el="location-map">
            <UaeMap label={intro.location.node} />
          </div>
        </div>

        {/* Scene 04 — six discipline marks, one system. Icons, not cards. */}
        <div
          className={`${styles.layer} ${styles.plates}`}
          data-el="plates"
          aria-hidden="true"
        >
          <p className={styles.plateTitle} data-el="plate-title">
            {intro.plates.title} <span>{intro.plates.accent}</span>
          </p>

          <ul className={styles.plateRack} data-el="plate-rack">
            {intro.disciplines.map((name, index) => (
              <li
                className={styles.plateItem}
                data-el="plate-card"
                key={name}
              >
                <span className={styles.plateIndex}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={styles.plateIcon} aria-hidden="true">
                  <DisciplineIcon index={index} />
                </span>
                <span className={styles.plateName}>{name}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* The canonical poster. Visible without JS, and settled at the end. */}
        <div className={styles.poster} data-el="poster">
          <div className={styles.posterTop} data-el="poster-top">
            <span className={styles.brand}>
              <span className={styles.mark} aria-hidden="true" />
              {intro.wordmark}
            </span>
            <span className={styles.posterCoords}>{coordinateLine}</span>
          </div>

          <div className={styles.posterMain}>
            <div className={styles.posterStatement}>
              <h2 id="intro-title" className={styles.posterTitle} data-el="poster-title">
                <span>{intro.titleLead}</span>
                <span className={styles.accent}>{intro.titleAccent}</span>
              </h2>
              <p className={styles.posterLead} data-el="poster-lead">
                {intro.lead}
              </p>
            </div>

            <div className={styles.posterAside}>
              <p className={styles.posterNote} data-el="poster-note">
                {intro.note}
              </p>
              <dl
                className={styles.posterMeta}
                data-el="poster-meta"
                aria-label={intro.metaLabel}
              >
                {intro.meta.map((item) => (
                  <div className={styles.metaRow} key={item.term}>
                    <dt className={styles.metaTerm}>{item.term}</dt>
                    <dd className={styles.metaValue}>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className={styles.posterFoot} data-el="poster-foot">
            <span>{intro.wordmark}</span>
            <span>{intro.location.city}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
