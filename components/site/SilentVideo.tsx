'use client';

import { useEffect, useRef } from 'react';

type SilentVideoProps = {
  src: string;
  poster: string;
  width: number;
  height: number;
  className?: string;
};

/**
 * A decorative, soundless loop: autoplay + muted + loop + playsInline. The web
 * encode carries no audio track at all, so muted autoplay is always allowed.
 *
 * Two courtesies on top of the markup:
 *   - `prefers-reduced-motion: reduce` keeps the poster still and pauses the
 *     element as soon as it hydrates (the CSS hides the video from first paint).
 *   - An IntersectionObserver pauses playback while the film is off screen and
 *     resumes it on return, so it never decodes far below the fold.
 */
export default function SilentVideo({ src, poster, width, height, className }: SilentVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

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
  }, [src]);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      width={width}
      height={height}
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
