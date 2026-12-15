'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function Cursor() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const wrap = wrapRef.current;
    const bubble = bubbleRef.current;
    if (!wrap || !bubble) return;

    let active = false;
    let wip = false;
    let lastX = -1;
    let lastY = -1;

    const xTo = gsap.quickTo(wrap, 'x', { duration: 0.18, ease: 'power3.out' });
    const yTo = gsap.quickTo(wrap, 'y', { duration: 0.18, ease: 'power3.out' });

    const setActive = (next: boolean) => {
      if (next === active) return;
      active = next;
      bubble.classList.toggle('scale-100', next);
      bubble.classList.toggle('opacity-100', next);
      bubble.classList.toggle('scale-50', !next);
      bubble.classList.toggle('opacity-0', !next);
    };

    const setWip = (next: boolean) => {
      if (next === wip) return;
      wip = next;
      bubble.textContent = next ? 'WIP' : 'Soon...';
    };

    const hitTest = (target: EventTarget | null) => {
      const trigger = (target as Element | null)?.closest?.('[data-cursor-soon]');
      setWip(trigger?.getAttribute('data-cursor-soon') === 'wip');
      setActive(Boolean(trigger));
    };

    const onPointerMove = (event: PointerEvent) => {
      lastX = event.clientX;
      lastY = event.clientY;
      xTo(lastX - 48);
      yTo(lastY - 48);
      hitTest(event.target);
    };

    const onScroll = () => {
      if (lastX < 0) return;
      hitTest(document.elementFromPoint(lastX, lastY));
    };

    const onLeave = () => setActive(false);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll, { capture: true });
      document.documentElement.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(wrap);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50"
      style={{ width: 96, height: 96 }}
    >
      <div
        ref={bubbleRef}
        className="flex size-full items-center justify-center rounded-full bg-dark-950/90 font-display text-lg leading-6 font-semibold text-lime backdrop-blur-md transition-[scale,opacity] duration-300 ease-(--ease-out-expo) scale-50 opacity-0"
      >
        Soon...
      </div>
    </div>
  );
}
