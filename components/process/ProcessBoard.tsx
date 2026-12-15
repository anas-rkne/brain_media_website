'use client';

import { CSSProperties, useEffect, useRef, useState } from 'react';

/** One stage on the board. Icons are masks under `/assets/10-process/`. */
export type ProcessStage = {
  number: string;
  title: string;
  description: string;
  icon: string;
};

const DEFAULT_STAGES: readonly ProcessStage[] = [
  {
    number: '01',
    title: 'Discover',
    description: 'Business goals, users, constraints and technical context.',
    icon: 'icon-discover.svg',
  },
  {
    number: '02',
    title: 'Define',
    description: 'Product strategy, priorities, architecture and success criteria.',
    icon: 'icon-define.svg',
  },
  {
    number: '03',
    title: 'Design',
    description: 'UX flows, visual system, prototypes and validation.',
    icon: 'icon-design.svg',
  },
  {
    number: '04',
    title: 'Build and scale',
    description: 'Development, implementation support and continuous improvement.',
    icon: 'icon-build.svg',
  },
];

type PathDef = {
  d: string;
  from: readonly [number, number];
  to: readonly [number, number];
  travel: number;
};

const PATHS_LTR: readonly PathDef[] = [
  { d: 'M356 124H598', from: [356, 124], to: [598, 124], travel: 750 },
  {
    d: 'M780.5 256V270L159.5 324V338',
    from: [780.5, 256],
    to: [159.5, 338],
    travel: 1150,
  },
  { d: 'M356 470H598', from: [356, 470], to: [598, 470], travel: 750 },
];

/**
 * The board is drawn at a fixed 954×594. In Arabic the whole picture is
 * mirrored — the same geometry read right to left — by reflecting every
 * x-coordinate around the centre line. The paths are straight lines, so the
 * mirror is exact and the travel direction flips with it.
 */
const BOARD_W = 954;
const CARD_W = 348;
const mirrorX = (x: number) => BOARD_W - x;

const PATHS_RTL: readonly PathDef[] = [
  {
    d: `M${mirrorX(356)} 124H${mirrorX(598)}`,
    from: [mirrorX(356), 124],
    to: [mirrorX(598), 124],
    travel: 750,
  },
  {
    d: `M${mirrorX(780.5)} 256V270L${mirrorX(159.5)} 324V338`,
    from: [mirrorX(780.5), 256],
    to: [mirrorX(159.5), 338],
    travel: 1150,
  },
  {
    d: `M${mirrorX(356)} 470H${mirrorX(598)}`,
    from: [mirrorX(356), 470],
    to: [mirrorX(598), 470],
    travel: 750,
  },
];

const CARD_POSITIONS = [
  { x: 0, y: 0 },
  { x: 606, y: 0 },
  { x: 0, y: 346 },
  { x: 606, y: 346 },
];

const EASE_OUT = 'cubic-bezier(.16, 1, .3, 1)';
const EASE_IN_OUT = 'cubic-bezier(.37, 0, .63, 1)';

type BoardState = {
  active: number;
  drawn: number;
  traveling: number | null;
  complete: boolean;
  resetting: boolean;
};

const INITIAL_STATE: BoardState = {
  active: 0,
  drawn: 0,
  traveling: null,
  complete: false,
  resetting: false,
};

const asset = (name: string) => `/assets/10-process/${name}`;

export default function ProcessBoard({
  stages = DEFAULT_STAGES,
  rtl = false,
}: {
  stages?: readonly ProcessStage[];
  rtl?: boolean;
}) {
  const paths = rtl ? PATHS_RTL : PATHS_LTR;

  const wrapRef = useRef<HTMLDivElement>(null);
  const keyRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const leadRefs = useRef<Array<HTMLElement | null>>([]);
  const hoveredRef = useRef<number | null>(null);

  const [scale, setScale] = useState(1);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [state, setState] = useState<BoardState>(INITIAL_STATE);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const measure = () => setScale(wrap.clientWidth / 954);
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    measure();

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(wrap);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;

    // Counts down in real time, but freezes while a card is hovered.
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        let remaining = ms;
        let last = performance.now();

        const tick = (now: number) => {
          if (cancelled) {
            reject(new Error('cancelled'));
            return;
          }
          if (hoveredRef.current === null) remaining -= now - last;
          last = now;
          if (remaining <= 0) resolve();
          else requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      });

    const bounce = (intro: boolean) => {
      keyRef.current?.animate(
        intro
          ? [
              { transform: 'translateY(0) scale(1)' },
              {
                transform: 'translateY(4px) scale(.92)',
                offset: 0.25,
                easing: EASE_OUT,
              },
              {
                transform: 'translateY(-2px) scale(1.03)',
                offset: 0.55,
                easing: EASE_IN_OUT,
              },
              { transform: 'translateY(0) scale(1)' },
            ]
          : [
              { transform: 'translateY(0) scale(1)' },
              {
                transform: 'translateY(1.5px) scale(.965)',
                offset: 0.3,
                easing: EASE_OUT,
              },
              { transform: 'translateY(0) scale(1)' },
            ],
        { duration: intro ? 900 : 520, easing: EASE_IN_OUT },
      );

      haloRef.current?.animate(
        [
          { opacity: 0.8, transform: 'scale(1)' },
          {
            opacity: 1,
            transform: `scale(${intro ? 1.35 : 1.08})`,
            offset: 0.35,
          },
          { opacity: 0.8, transform: 'scale(1)' },
        ],
        { duration: intro ? 1400 : 900, easing: EASE_IN_OUT },
      );

      if (intro) {
        ringRef.current?.animate(
          [
            { opacity: 0.9, transform: 'scale(.95)' },
            { opacity: 0, transform: 'scale(1.6)' },
          ],
          { duration: 900, easing: EASE_OUT },
        );
      }
    };

    const travel = (index: number) => {
      leadRefs.current[index]?.animate(
        [
          { offsetDistance: '0%', opacity: 0 },
          { opacity: 1, offset: 0.12 },
          { offsetDistance: '100%', opacity: 1, offset: 0.88 },
          { offsetDistance: '100%', opacity: 0 },
        ],
        { duration: paths[index].travel + 250, easing: EASE_IN_OUT },
      );
    };

    (async () => {
      try {
        let first = true;

        while (!cancelled) {
          setState(INITIAL_STATE);
          await wait(first ? 400 : 1700);
          first = false;

          for (let index = 0; index < paths.length; index += 1) {
            setState((current) => ({ ...current, traveling: index }));
            bounce(false);
            travel(index);
            await wait(paths[index].travel);
            setState((current) => ({
              ...current,
              traveling: null,
              drawn: index + 1,
              active: index + 1,
            }));
            await wait(1700);
          }

          setState((current) => ({ ...current, complete: true }));
          bounce(true);
          await wait(1500);
          setState((current) => ({
            ...current,
            complete: false,
            resetting: true,
          }));
          await wait(600);
        }
      } catch {
        // Cancelled when the board leaves the viewport or unmounts.
      }
    })();

    return () => {
      cancelled = true;
      setState(INITIAL_STATE);
    };
  }, [inView, paths]);

  const activeCard = hovered ?? state.active;
  const pathOn = (index: number) =>
    state.drawn > index || state.traveling === index;

  const cardX = (index: number) =>
    rtl
      ? BOARD_W - CARD_POSITIONS[index].x - CARD_W
      : CARD_POSITIONS[index].x;

  return (
    <div className="mt-[56px] px-4 max-lg:hidden">
      <div
        ref={wrapRef}
        className="_3N0scq_wrap"
        style={{ '--s': scale } as CSSProperties}
      >
        <div
          className="_3N0scq_board"
          data-complete={state.complete ? 'true' : undefined}
          data-resetting={state.resetting ? 'true' : undefined}
        >
          <svg
            className="_3N0scq_svg"
            width="954"
            height="594"
            viewBox="0 0 954 594"
            fill="none"
            aria-hidden="true"
          >
            {paths.map((path) => (
              <path
                key={path.d}
                d={path.d}
                stroke="#DADEE2"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            ))}
            {paths.map((path, index) => (
              <path
                key={`progress-${path.d}`}
                className="_3N0scq_progress"
                d={path.d}
                pathLength="1"
                stroke="#F0C519"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                data-on={pathOn(index) ? 'true' : undefined}
                style={{ '--travel': `${path.travel}ms` } as CSSProperties}
              />
            ))}
          </svg>

          {paths.map((path, index) => (
            <i
              key={`lead-${path.d}`}
              ref={(node) => {
                leadRefs.current[index] = node;
              }}
              className="_3N0scq_lead"
              style={{ offsetPath: `path('${path.d}')` }}
              aria-hidden="true"
            />
          ))}

          {stages.map((stage, index) => (
            <div
              key={stage.number}
              className="_3N0scq_float"
              style={{ animationDelay: `${-index}s` }}
            >
              <article
                className="_3N0scq_card"
                style={{ left: cardX(index), top: CARD_POSITIONS[index].y }}
                data-active={
                  activeCard === index || state.complete ? 'true' : undefined
                }
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
              >
                <span
                  className="_3N0scq_icon"
                  style={{
                    maskImage: `url(${asset(stage.icon)})`,
                    WebkitMaskImage: `url(${asset(stage.icon)})`,
                  }}
                  aria-hidden="true"
                />
                <span className="_3N0scq_number" aria-hidden="true">
                  {stage.number}
                </span>
                <div className="_3N0scq_copy">
                  <h3 className="_3N0scq_title">{stage.title}</h3>
                  <p className="_3N0scq_description">{stage.description}</p>
                </div>
              </article>
            </div>
          ))}

          <div ref={haloRef} className="_3N0scq_halo" aria-hidden="true" />

          <div className="_3N0scq_keyWrap" aria-hidden="true">
            <span ref={ringRef} className="_3N0scq_ring" />
            <div ref={keyRef} className="_3N0scq_key">
              <div
                className="_3N0scq_keyFace"
                style={{
                  maskImage: `url(${asset('key-mask.svg')})`,
                  WebkitMaskImage: `url(${asset('key-mask.svg')})`,
                }}
              />
              <img
                className="_3N0scq_keyOverlay"
                src={asset('key-overlay.svg')}
                alt=""
              />
              <div className="_3N0scq_keySoftlight">
                <img src={asset('key-softlight.svg')} alt="" />
              </div>
              <div className="_3N0scq_keyRim">
                <img src={asset('key-rim.svg')} alt="" />
              </div>
              {/* The reference key carries a dark pill glyph. The brand uses
                  the same Brain mark as the sections above, so it takes that
                  spot — dark ink against the yellow key face. */}
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  zIndex: 3,
                  top: '50%',
                  left: '50%',
                  width: 74,
                  height: 76,
                  transform: 'translate(-50%, -50%)',
                  backgroundColor: '#121212',
                  maskImage: 'url(/brand/brain-mark.svg)',
                  WebkitMaskImage: 'url(/brand/brain-mark.svg)',
                  maskSize: '100% 100%',
                  WebkitMaskSize: '100% 100%',
                  maskRepeat: 'no-repeat',
                  WebkitMaskRepeat: 'no-repeat',
                  maskPosition: 'center',
                  WebkitMaskPosition: 'center',
                }}
              />
            </div>
          </div>

          {paths.flatMap((path, index) => [
            { pos: path.from, on: pathOn(index), key: `${index}-from` },
            { pos: path.to, on: state.drawn > index, key: `${index}-to` },
          ]).map((node) => (
            <span
              key={node.key}
              className="_3N0scq_node"
              style={{ left: node.pos[0] - 12, top: node.pos[1] - 12 }}
              data-on={node.on ? 'true' : undefined}
              aria-hidden="true"
            >
              <img src={asset('node-idle.svg')} alt="" />
              <img
                className="_3N0scq_nodeOn"
                src={asset('node-active.svg')}
                alt=""
              />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
