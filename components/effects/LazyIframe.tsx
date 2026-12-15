'use client';

import { useEffect, useRef, useState } from 'react';

export default function LazyIframe({
  src,
  title,
  width,
  height,
  className = '',
}: {
  src: string;
  title: string;
  width: number;
  height: number;
  className?: string;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;

    const section = frame.closest('section') ?? frame;
    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setActive(true);
        loader.disconnect();
      },
      { rootMargin: '1200px 0px' },
    );
    loader.observe(section);

    const playback = new IntersectionObserver(([entry]) => {
      frame.contentDocument
        ?.getAnimations()
        .forEach((animation) =>
          entry.isIntersecting ? animation.play() : animation.pause(),
        );
    });
    playback.observe(frame);

    return () => {
      loader.disconnect();
      playback.disconnect();
    };
  }, []);

  return (
    <iframe
      ref={ref}
      src={active ? src : undefined}
      title={title}
      width={width}
      height={height}
      tabIndex={-1}
      aria-hidden="true"
      className={`pointer-events-none block border-0 bg-surface-bg-1 ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
    />
  );
}
