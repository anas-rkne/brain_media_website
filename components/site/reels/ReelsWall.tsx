'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Locale, ReelsWallCopy } from '@/lib/i18n';
import { formatReelDuration, type ReelView } from '@/lib/reels';
import { ArrowIcon } from '@/components/site/icons';
import styles from './reels.module.css';

type ReelsWallProps = {
  locale: Locale;
  reels: readonly ReelView[];
  copy: ReelsWallCopy;
  /** `library` sits on the full-width reels page; `embedded` inside a case column. */
  variant?: 'library' | 'embedded';
};

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M8 5.2v13.6L19.2 12 8 5.2Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M7 5h3.6v14H7V5Zm6.4 0H17v14h-3.6V5Z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="m6 6 12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * The reel wall: one flat grid of poster-first cards and a single shared
 * lightbox player. No video is mounted until a card is pressed, so the wall
 * only ships WebP posters; the player opens with sound, steps inside the list
 * it was opened from, and tears the reel down when it closes.
 */
export default function ReelsWall({
  locale,
  reels,
  copy,
  variant = 'library',
}: ReelsWallProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const wallRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const slugRef = useRef<string | null>(null);
  const caseHref = `/${locale}/work/tedx-alfalah-event`;

  const isOpen = activeIndex !== null;
  const active =
    activeIndex !== null && activeIndex >= 0 ? reels[activeIndex] : undefined;

  const openReel = useCallback((index: number, trigger: HTMLButtonElement | null) => {
    triggerRef.current = trigger;
    setActiveIndex(index);
  }, []);

  const close = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const step = useCallback(
    (delta: number) => {
      setActiveIndex((prev) => {
        if (prev === null || reels.length === 0) return prev;
        return (prev + delta + reels.length) % reels.length;
      });
    },
    [reels.length],
  );

  useEffect(() => {
    if (activeIndex !== null && reels[activeIndex]) {
      slugRef.current = reels[activeIndex].slug;
    }
  }, [activeIndex, reels]);

  /* Reset the transport whenever the open reel changes. */
  useEffect(() => {
    if (!active) return;
    setPlaying(false);
    setEnded(false);
    setTime(0);
    setDuration(active.duration);
  }, [active]);

  /* Start the reel with sound as the player opens or steps to the next one. */
  useEffect(() => {
    if (!active) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video.volume = 1;
    let cancelled = false;

    const attempt = video.play();
    if (attempt) {
      attempt.catch((error: unknown) => {
        if (cancelled) return;
        if ((error as { name?: string } | null)?.name === 'AbortError') return;
        // Autoplay with sound was blocked: stay on the poster and let the
        // visitor press the play control.
        setPlaying(false);
      });
    }

    return () => {
      cancelled = true;
      video.pause();
    };
  }, [active]);

  /* Scroll lock, focus trap, keyboard transport and focus return. */
  useEffect(() => {
    if (!isOpen) return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    (closeRef.current ?? dialogRef.current)?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setActiveIndex(null);
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const rtl = html.dir === 'rtl';
        const forward = (event.key === 'ArrowRight') !== rtl;
        event.preventDefault();
        setActiveIndex((prev) => {
          if (prev === null || reels.length === 0) return prev;
          return (prev + (forward ? 1 : -1) + reels.length) % reels.length;
        });
        return;
      }

      if (event.key === 'Tab') {
        const root = dialogRef.current;
        if (!root) return;
        const focusables = Array.from(
          root.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement;
        const inside = current instanceof Node && root.contains(current);
        if (event.shiftKey) {
          if (!inside || current === first) {
            event.preventDefault();
            last.focus();
          }
        } else if (!inside || current === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;

      const slug = slugRef.current;
      const card = slug
        ? wallRef.current?.querySelector<HTMLButtonElement>(`[data-reel-card="${slug}"]`)
        : null;
      (card ?? triggerRef.current)?.focus();
    };
  }, [isOpen, reels.length]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      if (video.ended) video.currentTime = 0;
      video.muted = false;
      const attempt = video.play();
      if (attempt) {
        attempt.catch(() => {
          setPlaying(false);
        });
      }
    } else {
      video.pause();
    }
  }, []);

  if (reels.length === 0) return null;

  const progress = duration > 0 ? Math.min(1, Math.max(0, time / duration)) : 0;
  const activeNumber = activeIndex !== null ? activeIndex + 1 : 0;

  return (
    <>
      <div
        ref={wallRef}
        className={`${styles.wall} ${variant === 'embedded' ? styles.wallEmbedded : ''}`}
      >
        <div className={styles.grid}>
          {reels.map((reel, index) => {
            /* The library opens on one large 2×2 poster; the embedded wall
               stays uniform so it sits calmly inside the case column. */
            const isFeature = variant === 'library' && index === 0;
            const hasCase = variant === 'library' && reel.collection !== 'brand';

            return (
              <article
                key={reel.slug}
                className={`${styles.card} ${isFeature ? styles.cardFeature : ''}`}
              >
                <button
                  type="button"
                  className={styles.cardButton}
                  data-reel-card={reel.slug}
                  onClick={(event) => openReel(index, event.currentTarget)}
                  aria-label={`${copy.play} — ${reel.title}`}
                >
                  <span className={styles.cardFrame}>
                    <img
                      className={styles.cardImage}
                      src={reel.poster}
                      alt=""
                      width={reel.width}
                      height={reel.height}
                      loading={variant === 'library' && index < 4 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                    <span className={styles.cardPlay} aria-hidden="true">
                      <PlayIcon />
                    </span>
                  </span>
                </button>

                {hasCase && (
                  <a className={styles.cardCase} href={caseHref}>
                    <span>{copy.caseLink}</span>
                    <ArrowIcon className={styles.caseArrow} />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {active &&
        createPortal(
          <div className={styles.lightbox}>
            <div className={styles.lightboxBackdrop} onClick={close} aria-hidden="true" />

            <div
              ref={dialogRef}
              className={styles.dialog}
              role="dialog"
              aria-modal="true"
              aria-label={`${copy.dialogLabel}: ${active.title}`}
              tabIndex={-1}
            >
              <header className={styles.dialogTop}>
                <span className={styles.dialogCounter} aria-hidden="true">
                  {pad(activeNumber)} <span>/</span> {pad(reels.length)}
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  className={styles.dialogClose}
                  onClick={close}
                  aria-label={copy.close}
                >
                  <CloseIcon />
                </button>
              </header>

              <div className={styles.dialogStage}>
                <button
                  type="button"
                  className={`${styles.navButton} ${styles.navPrev}`}
                  onClick={() => step(-1)}
                  aria-label={copy.previous}
                  disabled={reels.length < 2}
                >
                  <ArrowIcon className={styles.navIcon} />
                </button>

                <div className={styles.playerFrame}>
                  <video
                    key={active.slug}
                    ref={videoRef}
                    className={styles.playerVideo}
                    src={active.video}
                    poster={active.poster}
                    width={active.width}
                    height={active.height}
                    playsInline
                    preload="none"
                    tabIndex={-1}
                    onClick={togglePlay}
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                    onEnded={() => {
                      setPlaying(false);
                      setEnded(true);
                    }}
                    onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
                    onLoadedMetadata={(event) => {
                      const next = event.currentTarget.duration;
                      if (Number.isFinite(next) && next > 0) setDuration(next);
                    }}
                  />

                  {!playing && (
                    <button
                      type="button"
                      className={styles.playerOverlay}
                      onClick={togglePlay}
                      aria-label={ended ? copy.replay : copy.play}
                    >
                      <span className={styles.playerOverlayIcon} aria-hidden="true">
                        <PlayIcon />
                      </span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className={`${styles.navButton} ${styles.navNext}`}
                  onClick={() => step(1)}
                  aria-label={copy.next}
                  disabled={reels.length < 2}
                >
                  <ArrowIcon className={styles.navIcon} />
                </button>
              </div>

              <footer className={styles.dialogFoot}>
                <div className={styles.dialogTitleWrap}>
                  <p className={styles.dialogTitle} aria-live="polite">
                    {active.title}
                  </p>
                  <p className={styles.dialogSub}>{active.meta}</p>
                  {variant === 'library' && active.collection !== 'brand' && (
                    <a className={styles.dialogCase} href={caseHref}>
                      <span>{copy.caseLink}</span>
                      <ArrowIcon className={styles.caseArrow} />
                    </a>
                  )}
                </div>

                <div className={styles.dialogControls}>
                  <button
                    type="button"
                    className={styles.playerToggle}
                    onClick={togglePlay}
                    aria-label={playing ? copy.pause : ended ? copy.replay : copy.play}
                  >
                    {playing ? <PauseIcon /> : <PlayIcon />}
                  </button>
                  <div className={styles.timeWrap}>
                    <div className={styles.timeTrack} aria-hidden="true">
                      <span
                        className={styles.timeFill}
                        style={{ inlineSize: `${progress * 100}%` }}
                      />
                    </div>
                    <span className={styles.timeText}>
                      {formatReelDuration(time)} / {formatReelDuration(duration || active.duration)}
                    </span>
                  </div>
                </div>
              </footer>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
