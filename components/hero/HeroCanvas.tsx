'use client';

import { useEffect, useRef, useState } from 'react';

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const context =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ??
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (!context) return false;
    const info = context.getExtension('WEBGL_debug_renderer_info');
    const renderer = info ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

function waitForLoad() {
  return new Promise<void>((resolve) => {
    const start = () => {
      const idle = (
        window as Window & {
          requestIdleCallback?: (
            callback: () => void,
            options?: { timeout: number },
          ) => number;
        }
      ).requestIdleCallback;
      if (idle) idle(() => resolve(), { timeout: 2000 });
      else window.setTimeout(resolve, 300);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  });
}

export default function HeroCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'still'>('loading');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!supportsWebGL()) {
      setState('still');
      return;
    }

    let cancelled = false;
    let dispose = () => {};
    const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;

    (async () => {
      try {
        if (mobile) {
          await waitForLoad();
          if (cancelled) return;
        }

        const [{ createSilhouette, parseMesh }, buffer] = await Promise.all([
          import('@/lib/silhouette'),
          fetch('/assets/01-hero/silhouette.bin').then((response) => {
            if (!response.ok) throw new Error(`mesh ${response.status}`);
            return response.arrayBuffer();
          }),
        ]);

        if (cancelled) return;

        const scene = createSilhouette(canvas, parseMesh(buffer), {
          reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          light: mobile,
          appear: true,
          glitch: false,
        });

        scene.appear();

        let visible = true;
        const update = () => scene.setRunning(visible && !document.hidden);
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          update();
        });
        observer.observe(canvas);
        document.addEventListener('visibilitychange', update);
        update();
        setState('ready');

        dispose = () => {
          observer.disconnect();
          document.removeEventListener('visibilitychange', update);
          scene.dispose();
        };
      } catch {
        if (!cancelled) setState('still');
      }
    })();

    return () => {
      cancelled = true;
      dispose();
    };
  }, []);

  if (state === 'still') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${className} transition-opacity duration-1000 ease-out ${
        state === 'ready' ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
