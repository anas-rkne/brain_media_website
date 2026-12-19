'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Dictionary } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n/config';
import type { IntroGalleryItem } from '@/lib/intro-gallery';
import DisciplineIcon from './DisciplineIcon';
import IntroCanvas from './IntroCanvas';
import UaeMap from './UaeMap';
import styles from './introScene.module.css';

type Intro = Dictionary['intro'];
type Mode = 'static' | 'full';

const OPENING_TITLE_ID = 'intro-opening-title';

/**
 * Timeline map. The full section is 620svh tall, so there are 520svh of
 * travel: the first 220svh is the opening title + work wall, and the last
 * 300svh replays the original scene timeline (old progress 0.2 → 1) at its
 * original pace.
 */
const GALLERY_END = 220 / 520;
const SCENE_HANDOFF = 0.2;
/** Dust fades in during the last ~28svh before the wall hands off. */
const DUST_LEAD = 0.055;

const GALLERY_COLUMN_START = [0.05, 0.066, 0.058, 0.074] as const;
const GALLERY_COLUMN_END = GALLERY_END - 0.012;
const GALLERY_FADE_START = GALLERY_END - 0.03;
const GALLERY_FADE_DURATION = 0.024;
const TITLE_HOLD_END = 0.045;
const TITLE_RISE_DURATION = 0.085;
const TITLE_FADE_START = GALLERY_END - 0.032;
const TITLE_FADE_DURATION = 0.025;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Old scene/canvas progress mapped onto the post-gallery part of the timeline. */
const sceneTime = (progress: number) =>
  GALLERY_END +
  ((progress - SCENE_HANDOFF) / (1 - SCENE_HANDOFF)) * (1 - GALLERY_END);
const sceneDuration = (duration: number) =>
  duration * ((1 - GALLERY_END) / (1 - SCENE_HANDOFF));

/**
 * IntroCanvas progress. It sits at 0 (invisible) during the wall, eases into
 * the old 0.2 scattered-dust hold as the last cards leave, then follows the
 * mapped scene progress one-to-one to the poster.
 */
const canvasProgress = (progress: number) => {
  if (progress >= GALLERY_END) {
    return (
      SCENE_HANDOFF +
      ((progress - GALLERY_END) / (1 - GALLERY_END)) * (1 - SCENE_HANDOFF)
    );
  }
  const leadStart = GALLERY_END - DUST_LEAD;
  if (progress <= leadStart) return 0;
  return ((progress - leadStart) / DUST_LEAD) * SCENE_HANDOFF;
};

export default function IntroScene({
  intro,
  locale,
  gallery,
}: {
  intro: Intro;
  locale: Locale;
  gallery: readonly (readonly IntroGalleryItem[])[];
}) {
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

    const context = gsap.context(() => {
      const stage = element('stage');
      const opening = element('opening');
      const openingTitle = element('opening-title');
      const galleryEl = element('gallery');
      const galleryColumns = elements('gallery-column');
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
      const posterTitle = element('poster-title');
      const posterTitleLines = posterTitle
        ? Array.from(posterTitle.querySelectorAll(':scope > span'))
        : [];
      const posterLead = element('poster-lead');
      const posterNote = element('poster-note');
      const posterMeta = element('poster-meta');

      const isRtl = window.getComputedStyle(root).direction === 'rtl';
      const dir = isRtl ? -1 : 1;

      const headerHeight = () =>
        Number.parseFloat(
          window.getComputedStyle(root).getPropertyValue('--bm-header-h'),
        ) || 72;

      // The opening title starts centred at display size and ends as a compact
      // top-centred section heading, clear of the wall below.
      const titleEndScale = () => {
        if (!openingTitle) return 0.5;
        const startSize =
          Number.parseFloat(window.getComputedStyle(openingTitle).fontSize) || 64;
        const targetSize = Math.min(
          56,
          Math.max(
            28,
            Math.min(window.innerWidth * 0.042, window.innerHeight * 0.058),
          ),
        );
        return Math.min(0.82, Math.max(0.34, targetSize / startSize));
      };

      const titleRiseY = () => {
        if (!openingTitle) return 0;
        const stageHeight = stage?.clientHeight || window.innerHeight;
        const scaledHeight = openingTitle.offsetHeight * titleEndScale();
        const endCentre = headerHeight() + 20 + scaledHeight / 2;
        return endCentre - stageHeight / 2;
      };

      const columnStartY = (index: number) =>
        (galleryEl?.clientHeight || window.innerHeight) +
        28 +
        (index % 2) * 44;

      gsap.set(
        [integrated, corridor, location, plates, poster].filter(Boolean),
        { opacity: 0 },
      );
      if (opening) gsap.set(opening, { opacity: 1 });
      if (galleryEl) gsap.set(galleryEl, { autoAlpha: 1 });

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
      gsap.set(posterTitleLines, { opacity: 0, yPercent: 18 });
      gsap.set(
        [posterLead, posterNote, posterMeta].filter(Boolean),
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
          progressRef.current = canvasProgress(timeline.progress());
        },
      });

      timeline.to({}, { duration: 1 }, 0);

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

      // 00 — the title holds centred, then lifts into the section heading as
      // the first covers enter from below. It stays up for the whole wall.
      if (openingTitle) {
        timeline.to(
          openingTitle,
          {
            y: titleRiseY,
            scale: titleEndScale,
            duration: TITLE_RISE_DURATION,
            ease: 'power2.inOut',
          },
          TITLE_HOLD_END,
        );
        timeline.to(
          openingTitle,
          { opacity: 0, duration: TITLE_FADE_DURATION, ease: 'power1.in' },
          TITLE_FADE_START,
        );
      }

      // 00a — four columns of five covers scroll past at slightly different
      // offsets, each column travelling its own full length plus one viewport.
      galleryColumns.forEach((galleryColumn, index) => {
        const startAt =
          GALLERY_COLUMN_START[index % GALLERY_COLUMN_START.length];
        const endAt = (target: HTMLElement) =>
          -(target.offsetHeight + 28 + ((index + 1) % 2) * 44);

        timeline.fromTo(
          galleryColumn,
          { y: () => columnStartY(index) },
          {
            y: () => endAt(galleryColumn),
            duration: GALLERY_COLUMN_END - startAt,
            ease: 'none',
          },
          startAt,
        );
      });

      if (galleryEl) {
        timeline.to(
          galleryEl,
          {
            autoAlpha: 0,
            duration: GALLERY_FADE_DURATION,
            ease: 'power1.in',
          },
          GALLERY_FADE_START,
        );
      }

      // 01 — six columns, one passing slab, then a single yellow rule.
      if (integrated) {
        timeline.to(
          integrated,
          { opacity: 1, duration: sceneDuration(0.035) },
          sceneTime(0.185),
        );
      }
      if (columns) {
        timeline.to(
          column,
          {
            opacity: 1,
            y: 0,
            duration: sceneDuration(0.075),
            stagger: sceneDuration(0.006),
          },
          sceneTime(0.19),
        );
      }
      if (word) {
        timeline.to(
          word,
          { opacity: 0.9, scale: 1, duration: sceneDuration(0.085) },
          sceneTime(0.2),
        );
      }
      if (slab) {
        timeline.to(
          slab,
          {
            xPercent: dir * 170,
            rotate: 9,
            opacity: 1,
            duration: sceneDuration(0.14),
          },
          sceneTime(0.22),
        );
        timeline.to(
          slab,
          { opacity: 0, duration: sceneDuration(0.03) },
          sceneTime(0.325),
        );
      }
      if (lead) {
        timeline.to(
          lead,
          { opacity: 1, y: 0, duration: sceneDuration(0.07) },
          sceneTime(0.235),
        );
      }
      if (collapse) {
        timeline.to(
          collapse,
          { scaleX: 1, duration: sceneDuration(0.05) },
          sceneTime(0.29),
        );
      }
      if (columns) {
        timeline.to(
          column,
          {
            opacity: 0,
            y: -40,
            duration: sceneDuration(0.05),
            stagger: sceneDuration(0.004),
          },
          sceneTime(0.315),
        );
      }
      if (word) {
        timeline.to(
          word,
          { opacity: 0, duration: sceneDuration(0.05) },
          sceneTime(0.325),
        );
      }
      if (lead) {
        timeline.to(
          lead,
          { opacity: 0, duration: sceneDuration(0.04) },
          sceneTime(0.35),
        );
      }
      if (collapse) {
        timeline.to(
          collapse,
          { opacity: 0, duration: sceneDuration(0.03) },
          sceneTime(0.34),
        );
      }
      if (integrated) {
        timeline.to(
          integrated,
          { opacity: 0, duration: sceneDuration(0.035) },
          sceneTime(0.39),
        );
      }

      // 02 — two walls meet, then the note sits on one surface.
      if (corridor) {
        timeline.to(
          corridor,
          { opacity: 1, duration: sceneDuration(0.035) },
          sceneTime(0.4),
        );
      }
      if (corridorWorld) {
        timeline.to(
          corridorWorld,
          { z: 0, duration: sceneDuration(0.15) },
          sceneTime(0.4),
        );
      }
      if (wallLeft) {
        timeline.to(
          wallLeft,
          {
            xPercent: 0,
            rotateY: 4,
            opacity: 1,
            duration: sceneDuration(0.085),
          },
          sceneTime(0.405),
        );
      }
      if (wallRight) {
        timeline.to(
          wallRight,
          {
            xPercent: 0,
            rotateY: -4,
            opacity: 1,
            duration: sceneDuration(0.085),
          },
          sceneTime(0.405),
        );
      }
      timeline.to(
        [wallLeft, wallRight].filter(Boolean),
        { opacity: 0, duration: sceneDuration(0.035) },
        sceneTime(0.44),
      );
      if (corridorWhole) {
        timeline.to(
          corridorWhole,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: sceneDuration(0.065),
          },
          sceneTime(0.495),
        );
      }
      if (corridorWhole) {
        timeline.to(
          corridorWhole,
          { opacity: 0, y: -16, duration: sceneDuration(0.03) },
          sceneTime(0.545),
        );
      }
      if (corridor) {
        timeline.to(
          corridor,
          { opacity: 0, duration: sceneDuration(0.03) },
          sceneTime(0.56),
        );
      }

      // 03 — coordinates, the UAE outline and one node. The old discipline
      // row is gone; geography replaces the repetition.
      if (location) {
        timeline.to(
          location,
          { opacity: 1, duration: sceneDuration(0.035) },
          sceneTime(0.58),
        );
      }
      if (locationHead) {
        timeline.to(
          locationHead,
          { opacity: 1, y: 0, duration: sceneDuration(0.04) },
          sceneTime(0.585),
        );
      }
      if (coords) {
        timeline.to(
          coords,
          { opacity: 1, y: 0, duration: sceneDuration(0.05) },
          sceneTime(0.59),
        );
      }
      if (locationMap) {
        timeline.to(
          locationMap,
          { opacity: 1, duration: sceneDuration(0.055) },
          sceneTime(0.6),
        );
      }
      if (mapOutline) {
        timeline.to(
          mapOutline,
          { strokeDashoffset: 0, duration: sceneDuration(0.1) },
          sceneTime(0.61),
        );
      }
      if (mapNode) {
        timeline.to(
          mapNode,
          {
            opacity: 1,
            scale: 1,
            duration: sceneDuration(0.045),
            transformOrigin: '50% 50%',
          },
          sceneTime(0.655),
        );
      }
      timeline.to(
        [locationHead, coords, locationMap].filter(Boolean),
        { opacity: 0, duration: sceneDuration(0.03) },
        sceneTime(0.682),
      );
      if (location) {
        timeline.to(
          location,
          { opacity: 0, duration: sceneDuration(0.025) },
          sceneTime(0.7),
        );
      }

      // 04 — six disciplines as one row of marks, never a deck of cards.
      if (plates) {
        timeline.to(
          plates,
          { opacity: 1, duration: sceneDuration(0.03) },
          sceneTime(0.718),
        );
      }
      if (plateTitle) {
        timeline.to(
          plateTitle,
          { opacity: 1, y: 0, duration: sceneDuration(0.05) },
          sceneTime(0.722),
        );
      }
      timeline.to(
        plateCards,
        {
          opacity: 1,
          y: 0,
          duration: sceneDuration(0.06),
          stagger: sceneDuration(0.004),
        },
        sceneTime(0.728),
      );
      timeline.to(
        plateCards,
        {
          opacity: 0,
          y: -32,
          duration: sceneDuration(0.025),
          stagger: sceneDuration(0.003),
        },
        sceneTime(0.83),
      );
      if (plateTitle) {
        timeline.to(
          plateTitle,
          { opacity: 0, duration: sceneDuration(0.03) },
          sceneTime(0.83),
        );
      }
      if (plates) {
        timeline.to(
          plates,
          { opacity: 0, duration: sceneDuration(0.02) },
          sceneTime(0.858),
        );
      }

      // 05 — the poster settles. This block is the canonical, readable copy.
      // The particle mark is gone before the first title line becomes legible,
      // so no text ever sits over dust.
      if (poster) {
        timeline.to(
          poster,
          { opacity: 1, duration: sceneDuration(0.045) },
          sceneTime(0.915),
        );
      }
      timeline.to(
        posterTitleLines,
        {
          opacity: 1,
          yPercent: 0,
          duration: sceneDuration(0.06),
          stagger: sceneDuration(0.012),
        },
        sceneTime(0.925),
      );
      timeline.to(
        [posterLead, posterNote, posterMeta].filter(Boolean),
        {
          opacity: 1,
          y: 0,
          duration: sceneDuration(0.05),
          stagger: sceneDuration(0.008),
        },
        sceneTime(0.932),
      );

      const debugParam = new URLSearchParams(window.location.search).get('intro');
      const debug = debugParam === null ? null : Number.parseFloat(debugParam);

      if (debug !== null && Number.isFinite(debug)) {
        const value = clamp01(debug);
        timeline.scrollTrigger?.disable(false);
        timeline.progress(value);
        progressRef.current = canvasProgress(value);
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
  }, [mode, intro, locale, gallery]);

  return (
    <div ref={rootRef} className={styles.root} data-mode={mode}>
      <div className={styles.stage} data-el="stage">
        <div className={styles.grid} aria-hidden="true" />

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
        </div>

        {/* Scene 00a — the work wall: twenty covers, each opening its case. */}
        <div className={styles.gallery} data-el="gallery">
          <div className={styles.galleryColumns}>
            {gallery.map((galleryColumn, columnIndex) => (
              <div
                className={styles.galleryColumn}
                data-el="gallery-column"
                key={columnIndex}
              >
                {galleryColumn.map((item) => (
                  <a
                    className={styles.galleryCard}
                    data-el="gallery-card"
                    href={`/${locale}/work/${item.slug}`}
                    aria-label={locale === 'ar' ? item.nameAr : item.name}
                    key={item.slug}
                  >
                    <img
                      className={styles.galleryImage}
                      src={item.src}
                      srcSet={`${item.src} ${item.width}w, ${item.srcLarge} ${item.widthLarge}w`}
                      sizes="(max-width: 1023px) 24vw, 330px"
                      width={item.width}
                      height={item.height}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
                ))}
              </div>
            ))}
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
        </div>
      </div>
    </div>
  );
}
