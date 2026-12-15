'use client';

import { useEffect } from 'react';
import { setupReveal } from '@/lib/reveal';

export default function SiteEffects() {
  useEffect(() => setupReveal(), []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const containers = [
      ...document.querySelectorAll<HTMLElement>('[data-glitch]'),
    ];

    const cleanups = containers.map((container) => {
      const trigger = (container.closest('[data-cursor-soon]') ??
        container) as HTMLElement;
      const layers = [...container.querySelectorAll<HTMLElement>(':scope > div')];
      const slices = layers.slice(0, 4);
      const red = layers[4];
      const blue = layers[5];

      let raf = 0;
      let last = 0;
      const place = (layer: HTMLElement | undefined, slice: number, shift: number) => {
        if (!layer) return;
        const top = Math.random() * slice * 100 + 0.5;
        const inset = 100 * Math.random();
        layer.style.clipPath = `inset(${inset}% 0 ${Math.max(0, 100 - inset - top)}% 0)`;
        layer.style.transform = `translateX(${shift}px)`;
        layer.style.visibility = 'visible';
      };

      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        if (now - last < 1000 / 31) return;
        last = now;

        for (let index = 0; index < 4; index += 1) {
          place(slices[index], 1 / 8, (Math.random() - 0.5) * 50);
        }

        const glow = Math.random() < 0.3;
        if (glow && red && blue) {
          place(red, 1 / 6, 5);
          blue.style.clipPath = red.style.clipPath;
          blue.style.transform = 'translateX(-5px)';
          blue.style.visibility = 'visible';
        } else {
          if (red) red.style.visibility = 'hidden';
          if (blue) blue.style.visibility = 'hidden';
        }
      };

      const enter = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse' || raf) return;
        raf = requestAnimationFrame(tick);
      };

      const leave = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        layers.forEach((layer) => {
          if (layer) layer.style.visibility = 'hidden';
        });
      };

      trigger.addEventListener('pointerenter', enter);
      trigger.addEventListener('pointerleave', leave);

      return () => {
        leave();
        trigger.removeEventListener('pointerenter', enter);
        trigger.removeEventListener('pointerleave', leave);
      };
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
