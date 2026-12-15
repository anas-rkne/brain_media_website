/* ------------------------------------------------------------------ */
/* Reveal system — exact port of the reference split / reveal / signal */
/* ------------------------------------------------------------------ */

export const SIGNAL_DURATION = 1100;

const REVEAL_DURATION: Record<string, number> = {
  fade: 500,
  up: 900,
  slide: 600,
  lines: SIGNAL_DURATION,
};

type WordToken = { text: string; className: string };
type Token = WordToken | { br: true };

const tokenCache = new WeakMap<HTMLElement, Token[]>();

function isWord(token: Token): token is WordToken {
  return !('br' in token);
}

/* Collect the original words (and their classes) before the first split. */
function collectTokens(root: HTMLElement): Token[] {
  const tokens: Token[] = [];

  const walk = (node: Node, inherited: string) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? '';
      for (const part of text.split(/\s+/)) {
        if (part) tokens.push({ text: part, className: inherited });
      }
      return;
    }
    if (!(node instanceof Element)) return;
    if (node.tagName === 'BR') {
      tokens.push({ br: true });
      return;
    }
    const className = node.getAttribute('class') ?? inherited;
    node.childNodes.forEach((child) => walk(child, className));
  };

  root.childNodes.forEach((child) => walk(child, ''));
  return tokens;
}

/* Lay the words out exactly like the source markup, measure, then group. */
function layoutGroups(root: HTMLElement, tokens: Token[]): WordToken[][] {
  root.textContent = '';

  const spans: HTMLSpanElement[] = [];
  for (const token of tokens) {
    if (!isWord(token)) {
      root.appendChild(document.createElement('br'));
      continue;
    }
    const span = document.createElement('span');
    span.setAttribute('data-w', '');
    if (token.className) span.className = token.className;
    span.textContent = token.text;
    root.appendChild(span);
    root.appendChild(document.createTextNode(' '));
    spans.push(span);
  }

  // Force a synchronous layout before reading offsetTop.
  void root.offsetWidth;

  const groups: WordToken[][] = [];
  let group: WordToken[] = [];
  let lastTop: number | null = null;
  let spanIndex = 0;

  for (const token of tokens) {
    if (!isWord(token)) {
      if (group.length) groups.push(group);
      group = [];
      lastTop = null;
      continue;
    }
    const top = spans[spanIndex++].offsetTop;
    if (lastTop === null || Math.abs(top - lastTop) > 2) {
      if (group.length) groups.push(group);
      group = [];
      lastTop = top;
    }
    group.push(token);
  }
  if (group.length) groups.push(group);

  return groups;
}

function renderGroups(root: HTMLElement, groups: WordToken[][]) {
  const fragment = document.createDocumentFragment();

  groups.forEach((group, lineIndex) => {
    const line = document.createElement('span');
    line.className = 'reveal-line';

    const inner = document.createElement('span');
    inner.style.setProperty('--line', String(lineIndex));

    group.forEach((token, wordIndex) => {
      if (wordIndex > 0) inner.appendChild(document.createTextNode(' '));
      if (token.className) {
        const span = document.createElement('span');
        span.className = token.className;
        span.textContent = token.text;
        inner.appendChild(span);
      } else {
        inner.appendChild(document.createTextNode(token.text));
      }
    });

    line.appendChild(inner);
    line.appendChild(document.createTextNode(' '));
    fragment.appendChild(line);
  });

  root.textContent = '';
  root.appendChild(fragment);
  root.dataset.split = '';
}

/* Split one `[data-reveal="lines"]` heading into one block span per line. */
export function splitLines(root: HTMLElement) {
  if (!root.isConnected) return;
  if ('signal' in root.dataset) return;

  let tokens = tokenCache.get(root);
  if (!tokens) {
    tokens = collectTokens(root);
    tokenCache.set(root, tokens);
  }

  renderGroups(root, layoutGroups(root, tokens));
}

/* ------------------------------------------------------------------ */
/* Signal glitch — slices + RGB clones, 1100ms WAAPI                   */
/* ------------------------------------------------------------------ */

const STOPS = [0, 0.18, 0.31, 0.38, 0.61, 0.68, 0.86, 1];
const X_OFFSETS = [-0.8, 0.55, -1, 0.18, 0.9, -0.35, 0.55];
const OPACITY_DELAYS = [0, 0.12, 0.03, 0.2, 0.08, 0, 0.15];

function cloneForSignal(root: HTMLElement, color: string | null) {
  const clone = root.cloneNode(true) as HTMLElement;

  clone.querySelectorAll('[data-signal-layer]').forEach((node) => node.remove());
  clone.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
  clone.querySelectorAll('a[href]').forEach((node) => node.removeAttribute('href'));
  clone.querySelectorAll('[tabindex]').forEach((node) => node.removeAttribute('tabindex'));

  for (const attribute of [
    'id',
    'data-reveal',
    'data-revealed',
    'data-reveal-done',
    'data-signal',
    'data-split',
  ]) {
    clone.removeAttribute(attribute);
  }

  if (color) {
    clone.style.color = color;
    clone.querySelectorAll<HTMLElement>('*').forEach((node) => {
      node.style.color = 'inherit';
    });
  }

  clone.setAttribute('aria-hidden', 'true');
  clone.setAttribute('inert', '');
  clone.style.position = 'absolute';
  clone.style.margin = '0';
  clone.style.visibility = 'visible';
  clone.style.opacity = '1';
  clone.style.pointerEvents = 'none';

  return clone;
}

function positionClone(clone: HTMLElement, width: number) {
  clone.style.left = '18px';
  clone.style.top = '18px';
  clone.style.width = `${width}px`;
  clone.style.boxSizing = 'border-box';
  return clone;
}

/* Trigger the 1100ms signal effect on a revealed lines heading. */
export function signal(root: HTMLElement) {
  if ('signal' in root.dataset) return;

  const style = getComputedStyle(root);
  const width = root.offsetWidth;
  const height = root.offsetHeight;
  const maxOffset = Math.min(14, 0.17 * parseFloat(style.fontSize));

  const darkest = [root, ...root.querySelectorAll('.reveal-line *')]
    .map((node) => {
      const color = getComputedStyle(node).color.match(/[\d.]+/g) ?? ['18', '18', '18'];
      return color.slice(0, 3).map(Number);
    })
    .reduce((best, next) =>
      next[0] + next[1] + next[2] < best[0] + best[1] + best[2] ? next : best,
    );

  const colors = [
    `rgb(${darkest[0]},255,255)`,
    `rgb(255,${darkest[1]},255)`,
    `rgb(255,255,${darkest[2]})`,
  ];

  if (getComputedStyle(root).position === 'static') {
    root.style.position = 'relative';
  }

  const layer = document.createElement('div');
  layer.dataset.signalLayer = '';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = `position:absolute;isolation:isolate;pointer-events:none;left:${
    -18 - root.clientLeft
  }px;top:${-18 - root.clientTop}px;width:${width + 36}px;height:${height + 36}px;`;

  const animations: Animation[] = [];
  const animate = (element: Element, frames: Keyframe[], duration = SIGNAL_DURATION) => {
    const animation = element.animate(frames, { duration, fill: 'both' });
    animations.push(animation);
    return animation;
  };

  for (let i = 0; i < STOPS.length - 1; i++) {
    const slice = document.createElement('div');
    slice.style.cssText = 'position:absolute;inset:0;';

    const top = i === 0 ? 0 : 18 + STOPS[i] * height;
    const bottom = i === STOPS.length - 2 ? 0 : 18 + (1 - STOPS[i + 1]) * height;
    slice.style.clipPath = `inset(${top}px 0 ${bottom}px 0)`;
    layer.appendChild(slice);

    const offset = X_OFFSETS[i] * maxOffset;
    const opacityDelay = OPACITY_DELAYS[i];

    animate(slice, [
      { offset: 0, opacity: Number(!opacityDelay), transform: `translateX(${offset}px)`, easing: 'steps(1,end)' },
      { offset: opacityDelay || 0.01, opacity: 1, transform: `translateX(${offset}px)`, easing: 'steps(1,end)' },
      { offset: 0.3, opacity: 1, transform: `translateX(${-0.32 * offset}px)`, easing: 'steps(1,end)' },
      { offset: 0.49, opacity: 1, transform: `translateX(${0.12 * offset}px)`, easing: 'ease-out' },
      { offset: 0.73, opacity: 1, transform: 'translateX(0px)' },
      { offset: 0.88, opacity: 0, transform: 'translateX(0px)' },
      { offset: 1, opacity: 0, transform: 'translateX(0px)' },
    ]);

    colors.forEach((color, colorIndex) => {
      const clone = positionClone(cloneForSignal(root, color), width);
      clone.style.mixBlendMode = 'multiply';
      slice.appendChild(clone);

      const colorOffset = (colorIndex - 1) * maxOffset * (i % 3 === 1 ? 0.55 : 0.23);

      animate(clone, [
        { offset: 0, transform: `translateX(${colorOffset}px)`, easing: 'steps(1,end)' },
        { offset: 0.3, transform: `translateX(${-0.6 * colorOffset}px)`, easing: 'steps(1,end)' },
        { offset: 0.49, transform: `translateX(${0.24 * colorOffset}px)`, easing: 'ease-out' },
        { offset: 0.73, transform: 'translateX(0px)' },
        { offset: 1, transform: 'translateX(0px)' },
      ]);
    });
  }

  const finalClone = positionClone(cloneForSignal(root, null), width);
  layer.appendChild(finalClone);

  const finalAnimation = animate(finalClone, [
    { offset: 0, opacity: 0 },
    { offset: 0.69, opacity: 0 },
    { offset: 0.88, opacity: 1 },
    { offset: 1, opacity: 1 },
  ]);

  root.dataset.signal = '';
  root.appendChild(layer);

  const cleanup = () => {
    animations.forEach((animation) => animation.cancel());
    layer.remove();
    delete root.dataset.signal;
  };

  finalAnimation.finished.then(cleanup, cleanup);
}

/* ------------------------------------------------------------------ */
/* Reveal + auto-signal manager                                        */
/* ------------------------------------------------------------------ */

export function setupReveal() {
  const pending = new Set<HTMLElement>();
  const start = performance.now();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const addPending = () => {
    document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])').forEach((el) => {
      pending.add(el);
    });
  };

  const splitAll = () => {
    document.querySelectorAll<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
      if (!('split' in el.dataset)) splitLines(el);
    });
  };

  const reveal = (el: HTMLElement) => {
    pending.delete(el);

    const boot = performance.now() - start < 1000 ? 200 : 0;
    if (boot) el.style.setProperty('--reveal-boot', `${boot}ms`);

    if (el.dataset.reveal === 'lines' && !reduced) signal(el);
    el.dataset.revealed = '';

    const delay =
      (parseFloat(getComputedStyle(el).getPropertyValue('--reveal-delay')) || 0) * 1000;
    const total = delay + boot + (REVEAL_DURATION[el.dataset.reveal ?? ''] ?? 800) + 50;

    window.setTimeout(() => {
      if (el.isConnected) el.dataset.revealDone = '';
    }, total);
  };

  let ready = false;
  let frame = 0;

  const flush = () => {
    frame = 0;
    if (!ready) return;
    const viewport = window.innerHeight;

    for (const el of pending) {
      if (!el.isConnected) {
        pending.delete(el);
        continue;
      }
      if (el.dataset.reveal === 'lines' && !('split' in el.dataset)) continue;

      const rect = el.getBoundingClientRect();
      if (
        (rect.width !== 0 || rect.height !== 0) &&
        rect.top < viewport - Math.min(48, 0.2 * rect.height) &&
        rect.bottom > 0
      ) {
        reveal(el);
      }
    }
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(flush);
  };

  splitAll();
  addPending();

  const fontsReady = document.fonts.ready.then(() => {
    splitAll();
    schedule();
  });

  fontsReady.then(() => {
    ready = true;
    schedule();
  });

  const observer = new MutationObserver(() => {
    addPending();
    schedule();
  });
  observer.observe(document.body, { childList: true, subtree: true });

  let resizeTimer = 0;
  let lastWidth = window.innerWidth;

  const onResize = () => {
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        splitAll();
        schedule();
      }, 100);
    }
    schedule();
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', schedule);

  /* Auto re-signal visible lines headings every 6–10s, like the reference. */
  const nextSignal = new WeakMap<HTMLElement, number>();
  const signalTimer = window.setInterval(() => {
    if (document.hidden) return;
    const now = performance.now();
    const viewport = window.innerHeight;

    document
      .querySelectorAll<HTMLElement>('[data-reveal="lines"][data-reveal-done]')
      .forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (!(rect.width > 0 && rect.top >= 0 && rect.bottom <= viewport)) {
          nextSignal.delete(el);
          return;
        }
        const at = nextSignal.get(el);
        if (at === undefined) {
          nextSignal.set(el, now + 6000 + 4000 * Math.random());
        } else if (now >= at && !('signal' in el.dataset)) {
          nextSignal.set(el, now + 6000 + 4000 * Math.random());
          signal(el);
        }
      });
  }, 250);

  return () => {
    observer.disconnect();
    window.clearTimeout(resizeTimer);
    window.clearInterval(signalTimer);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', schedule);
    if (frame) cancelAnimationFrame(frame);
  };
}
