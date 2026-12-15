'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const QUERY =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const CHARS = '.:-=+*#%@';
const COLORS = [
  { color: '#646aed', share: 0.01 },
  { color: '#d5fe00', share: 0.02 },
  { color: '#121212', share: 0.1 },
];

function hash(x: number, y: number, z: number) {
  const value = 43758.5453 * Math.sin(127.1 * x + 311.7 * y + 74.7 * z);
  return value - Math.floor(value);
}

function isOverText(x: number, y: number) {
  let node: Node | null = null;
  let offset = 0;

  if ('caretPositionFromPoint' in document) {
    const position = (
      document as Document & {
        caretPositionFromPoint: (
          x: number,
          y: number,
        ) => { offsetNode: Node | null; offset: number } | null;
      }
    ).caretPositionFromPoint(x, y);
    node = position?.offsetNode ?? null;
    offset = position?.offset ?? 0;
  } else {
    const range = (
      document as Document & {
        caretRangeFromPoint?: (x: number, y: number) => Range | null;
      }
    ).caretRangeFromPoint?.(x, y);
    node = range?.startContainer ?? null;
    offset = range?.startOffset ?? 0;
  }

  if (!node || node.nodeType !== Node.TEXT_NODE) return false;

  const length = node.textContent?.length ?? 0;
  const range = document.createRange();

  for (const index of [offset - 1, offset]) {
    if (index < 0 || index >= length) continue;
    range.setStart(node, index);
    range.setEnd(node, index + 1);
    const rect = range.getBoundingClientRect();
    if (
      x >= rect.left - 2 &&
      x <= rect.right + 2 &&
      y >= rect.top - 2 &&
      y <= rect.bottom + 2
    ) {
      return true;
    }
  }

  return false;
}

export default function HoverAscii() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(QUERY);
    const update = () => setEnabled(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    resize();

    let pointerX = -10000;
    let pointerY = -10000;
    let hovering = false;
    let strength = 0;
    let speed = 0;
    let phase = 0;
    let last = performance.now();
    let lastMouse = 0;
    let raf = 0;
    let time = performance.now();
    let nextSample = 0;
    let generation = 0;
    let obstacles: { left: number; right: number; top: number; bottom: number }[] =
      [];
    let backgroundCache = new WeakMap<Element, boolean>();
    const cache = new Map<number, { value: boolean | undefined; gen: number }>();

    const refresh = () => {
      generation += 1;
      backgroundCache = new WeakMap();
      time = performance.now();
    };

    const hasOpaqueBackground = (element: Element) => {
      for (let node = element; node && node !== document.body; node = node.parentElement!) {
        let opaque = backgroundCache.get(node);
        if (opaque === undefined) {
          const match = window
            .getComputedStyle(node)
            .backgroundColor.match(/rgba?\(([^)]+)\)/);
          opaque =
            (match
              ? Number(match[1].split(/[,/ ]+/).filter(Boolean)[3] ?? 1)
              : 0) > 0.5;
          backgroundCache.set(node, opaque);
        }
        if (opaque) return true;
      }
      return false;
    };

    const visible = (gridX: number, gridY: number, x: number, y: number) => {
      if (
        x < 0 ||
        y < 0 ||
        x >= window.innerWidth ||
        y >= window.innerHeight ||
        obstacles.some(
          (rect) =>
            x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom,
        )
      ) {
        return false;
      }

      const key = 100003 * gridX + gridY;
      const cached = cache.get(key);
      if (cached?.gen === generation) return cached.value;
      if (performance.now() > nextSample) return cached?.value;

      const element = document.elementFromPoint(x, y);
      const draw =
        !element ||
        (!(
          element.closest(
            'img, video, svg, canvas, iframe, input, textarea, select',
          ) || hasOpaqueBackground(element)
        ) &&
          !isOverText(x, y));

      if (cache.size > 60000) cache.clear();
      cache.set(key, { value: draw, gen: generation });
      return draw;
    };

    const ensureLoop = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    function frame(now: number) {
      let unresolved = false;

      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1);
      last = Math.max(now, last);
      strength +=
        (+hovering - strength) * (1 - Math.exp(-dt * (hovering ? 10 : 3)));
      strength = Math.min(Math.max(strength, 0), 1);

      const moving = now - lastMouse < 120;
      speed +=
        (+moving - speed) * (1 - Math.exp(-dt * (moving ? 20 : 8)));
      phase += 12 * dt * speed;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (strength < 0.002 && !hovering) {
        raf = 0;
        return;
      }

      if (performance.now() - time > 2000) refresh();
      nextSample = performance.now() + 3;
      obstacles = [
        ...document.querySelectorAll('header, [data-cursor-skip]'),
      ].map((element) => element.getBoundingClientRect());

      ctx!.font = '500 8px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx!.textAlign = 'center';
      ctx!.textBaseline = 'middle';

      const density = phase;
      const worldX = pointerX + window.scrollX;
      const worldY = pointerY + window.scrollY;
      const startX = Math.floor((worldX - 200) / 10);
      const endX = Math.ceil((worldX + 200) / 10);
      const startY = Math.floor((worldY - 200) / 10);
      const endY = Math.ceil((worldY + 200) / 10);

      for (let gridX = startX; gridX <= endX; gridX += 1) {
        for (let gridY = startY; gridY <= endY; gridY += 1) {
          const offsetX = 10 * gridX - worldX;
          const offsetY = 10 * gridY - worldY;
          const distance = Math.hypot(offsetX, offsetY);
          if (distance >= 200) continue;

          const draw = visible(
            gridX,
            gridY,
            10 * gridX - window.scrollX,
            10 * gridY - window.scrollY,
          );
          if (draw === undefined) unresolved = true;
          if (!draw) continue;

          const falloff = 1 - distance / 200;
          const eased = falloff * falloff * (3 - 2 * falloff) * strength;
          const step = Math.floor(
            density * (0.5 + hash(gridX, gridY, 7)) +
              10 * hash(gridX, gridY, 8),
          );
          let character = Math.round(eased * (CHARS.length - 1));
          const noise = hash(gridX, gridY, step);

          if (noise < 0.2 * 0.35) {
            character = Math.floor(hash(gridX, gridY, step + 0.3) * CHARS.length);
          } else if (noise < 0.35) {
            character += Math.round((hash(gridX, gridY, step + 0.6) - 0.5) * 4);
          }
          character = Math.min(Math.max(character, 0), CHARS.length - 1);

          let color = '#dadee2';
          let pick = hash(gridX, gridY, step + 0.9);
          for (const entry of COLORS) {
            if (pick < entry.share) {
              color = entry.color;
              break;
            }
            pick -= entry.share;
          }

          ctx!.fillStyle = color;
          ctx!.globalAlpha = Math.min(1, 1.4 * eased);
          ctx!.fillText(
            CHARS[character],
            worldX - window.scrollX + offsetX,
            worldY - window.scrollY + offsetY,
          );
        }
      }

      ctx!.globalAlpha = 1;

      if (hovering && !unresolved && speed < 0.01 && strength > 0.995) {
        raf = 0;
      } else {
        raf = requestAnimationFrame(frame);
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      lastMouse = performance.now();
      hovering = true;
      ensureLoop();
    };

    const onPointerOut = (event: MouseEvent) => {
      if (event.relatedTarget) return;
      hovering = false;
      ensureLoop();
    };

    const onScroll = () => ensureLoop();

    const onResize = () => {
      resize();
      generation += 1;
      ensureLoop();
    };

    let mutationTimer = 0;
    const onMutation = () => {
      window.clearTimeout(mutationTimer);
      mutationTimer = window.setTimeout(refresh, 100);
    };
    const mutationObserver = new MutationObserver(onMutation);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseout', onPointerOut);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('toggle', onMutation, true);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(mutationTimer);
      mutationObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseout', onPointerOut);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('toggle', onMutation, true);
    };
  }, [enabled]);

  if (!enabled) return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-35 size-full"
    />,
    document.body,
  );
}
