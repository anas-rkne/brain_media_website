'use client';

import { useEffect, useRef, useState } from 'react';
import type { WorkVideoSource } from '@/lib/work-media';

type SilentVideoProps = {
  src: string;
  poster: string;
  width: number;
  height: number;
  /** Phone cut used in place of the desktop film at ≤767px. */
  mobile?: WorkVideoSource;
  className?: string;
};

const MOBILE_QUERY = '(max-width: 767px)';

/**
 * A decorative, soundless loop: autoplay + muted + loop + playsInline. The web
 * encode carries no audio track at all, so muted autoplay is always allowed.
 *
 * The source is picked after hydration from the standard 768px breakpoint so
 * a phone only ever fetches the mobile cut (and a desktop never fetches it).
 * Until the right source resolves the poster underneath stays on screen.
 *
 * Two courtesies on top of the markup:
 *   - `prefers-reduced-motion: reduce` keeps the poster still and pauses the
 *     element as soon as it hydrates (the CSS hides the video from first paint).
 *   - An IntersectionObserver pauses playback while the film is off screen and
 *     resumes it on return, so it never decodes far below the fold.
 */
export default function SilentVideo({
  src,
  poster,
  width,
  height,
  mobile,
  className,
}: SilentVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState<WorkVideoSource | null>(null);

  /* Resolve the right cut once mounted and keep it in sync on resize. */
  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const sync = () => {
      const next =
        mobile && query.matches ? mobile : { src, poster, width, height };
      setActive((prev) =>
        prev &&
        prev.src === next.src &&
        prev.poster === next.poster &&
        prev.width === next.width &&
        prev.height === next.height
          ? prev
          : next,
      );
    };

    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, [src, poster, width, height, mobile]);

  useEffect(() => {
    const video = ref.current;
    if (!video || !active) return;

    // React can drop the muted attribute on hydration; set the property too.
    video.muted = true;
    video.defaultMuted = true;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer: IntersectionObserver | null = null;
    let visible = true;

    const sync = () => {
      if (motion.matches) {
        video.pause();
        return;
      }
      if (visible) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          sync();
        },
        { threshold: 0.05 },
      );
      observer.observe(video);
    }

    motion.addEventListener('change', sync);
    sync();

    return () => {
      observer?.disconnect();
      motion.removeEventListener('change', sync);
    };
  }, [active]);

  if (!active) return null;

  return (
    <video
      key={active.src}
      ref={ref}
      className={className}
      src={active.src}
      poster={active.poster}
      width={active.width}
      height={active.height}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
