'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './services.module.css';

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const context =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ??
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (!context) return false;
    const info = context.getExtension('WEBGL_debug_renderer_info');
    const renderer = info
      ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL))
      : '';
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/**
 * WebGL plate with a static SVG twin. The twin is drawn first, so the section
 * never shows an empty square while the shader module loads — and it stays if
 * WebGL is missing or the compiler rejects the program.
 */
export default function ServicesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'still'>('loading');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let timer = 0;
    let dispose = () => {};

    const fallBack = () => {
      timer = window.setTimeout(() => {
        if (!cancelled) setState('still');
      }, 0);
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !supportsWebGL()) {
      fallBack();
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    (async () => {
      try {
        const { createBrain } = await import('@/lib/brain');
        if (cancelled) return;

        const scene = createBrain(canvas);
        scene.setRunning(false);

        let started = false;
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting && !started) {
              started = true;
              scene.start();
            }
            scene.setRunning(entry.isIntersecting && !document.hidden);
          },
          { rootMargin: '160px' },
        );
        observer.observe(canvas);

        const onVisibility = () => scene.setRunning(!document.hidden);
        document.addEventListener('visibilitychange', onVisibility);

        dispose = () => {
          observer.disconnect();
          document.removeEventListener('visibilitychange', onVisibility);
          scene.dispose();
        };

        timer = window.setTimeout(() => {
          if (!cancelled) setState('ready');
        }, 0);
      } catch {
        if (!cancelled) fallBack();
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      dispose();
    };
  }, []);

  return (
    <div className={styles.plate} aria-hidden="true">
      {state === 'still' ? (
        <svg
          className={styles.plateStill}
          viewBox="0 0 120 120"
          focusable="false"
        >
          <defs>
            <radialGradient id="bm-services-glow">
              <stop offset="0" stopColor="#f2bf0c" stopOpacity="0.34" />
              <stop offset="1" stopColor="#f2bf0c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="59" fill="url(#bm-services-glow)" />
          <rect
            x="34"
            y="34"
            width="52"
            height="52"
            rx="13"
            fill="currentColor"
          />
          <path
            d="M63.4 45 52.6 59.4H59.2L56.6 75 67.4 60.6H60.8Z"
            fill="#0d0d0d"
          />
        </svg>
      ) : (
        <canvas ref={canvasRef} className={styles.canvas} />
      )}
    </div>
  );
}
