'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './CopperField.module.css';

/**
 * Copper Field — the fixed shader plate behind the home page.
 *
 * A 1024 × 4096 procedural PCB board is drawn once into an offscreen canvas
 * (packed as R = copper traces, G = signal path, B = vias/pads), uploaded as
 * a single texture and rendered by one fullscreen fragment shader. The shader
 * keeps a slow ambient drift, runs small gold packets along the signal mask
 * and lets a metallic sheen pass over the copper — independent of scroll.
 */
export default function CopperField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let dispose: (() => void) | null = null;
    let idleId: number | null = null;
    let timeoutId: number | null = null;

    const boot = async () => {
      if (cancelled) return;
      try {
        const { createCopperField } = await import('@/lib/copper-field');
        if (cancelled) return;
        const field = createCopperField(canvas, {
          reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        });
        if (!field) return;
        dispose = field.dispose;
        setReady(true);
      } catch {
        /* Keep the flat html background as the no-WebGL fallback. */
      }
    };

    const start = () => {
      type IdleWindow = Window & {
        requestIdleCallback?: (
          callback: () => void,
          options?: { timeout: number },
        ) => number;
      };
      const idle = (window as IdleWindow).requestIdleCallback;
      if (idle) {
        idleId = idle(
          () => {
            idleId = null;
            void boot();
          },
          { timeout: 1400 },
        );
      } else {
        timeoutId = window.setTimeout(() => {
          timeoutId = null;
          void boot();
        }, 180);
      }
    };

    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('load', start);
      if (idleId !== null) {
        (
          window as Window & { cancelIdleCallback?: (id: number) => void }
        ).cancelIdleCallback?.(idleId);
      }
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      dispose?.();
    };
  }, []);

  return (
    <div
      className={styles.root}
      data-ready={ready ? 'true' : 'false'}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
