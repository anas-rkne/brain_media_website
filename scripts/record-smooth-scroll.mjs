/**
 * Records a full-page, smooth-scroll film of a live website.
 *
 *   node scripts/record-smooth-scroll.mjs <url> --out <file.mp4> [options]
 *
 * Why a script instead of a screen-recorder app: lazy images, self-hosted
 * fonts, scroll-triggered reveals and Lenis smooth-scroll only come alive
 * after the page has been scrolled once. So this tool drives a real Chrome
 * over the DevTools protocol in three passes:
 *
 *   1. warm-up — wheels through the whole page, forces every lazy image to
 *      load and decode, and waits for fonts and network to settle;
 *   2. reload — starts again from the top with a warm cache, so the story
 *      plays from its opening frame with nothing left to fetch;
 *   3. record — captures the viewport via CDP screencast while feeding the
 *      page real wheel events shaped by a smooth accelerate → cruise →
 *      decelerate curve, so Lenis (or native scrolling) glides naturally.
 *
 * Frames are encoded with ffmpeg to H.264 High / yuv420p / 30 fps / no audio
 * / +faststart, the same web master convention as `prepare-work-videos.mjs`.
 *
 * Options:
 *   --out <path>        output mp4 (default: ./smooth-scroll.mp4)
 *   --width <px>        viewport width (default 1600)
 *   --height <px>       viewport height (default 900)
 *   --duration <s>      total scroll film length in seconds (default 34)
 *   --accel <s>         ease-in seconds (default 2.2)
 *   --decel <s>         ease-out seconds (default 2.8)
 *   --fps <n>           output frame rate (default 30)
 *   --crf <n>           x264 constant rate factor (default 22)
 *   --quality <n>       screencast JPEG quality 50–100 (default 90)
 *   --poster <path>     optional WebP poster frame
 *   --poster-at <s>     poster timestamp in the film (default 0.4)
 *   --keep-frames       keep captured JPEG frames and the ffmpeg list
 *   --headed            show the Chrome window (debugging)
 *
 * Requires Chrome/Chromium and ffmpeg on PATH (or set CHROME_PATH / FFMPEG).
 */
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/* ------------------------------------------------------------------ */
/* CLI                                                                 */
/* ------------------------------------------------------------------ */

function parseArgs(argv) {
  const opts = {
    url: '',
    out: 'smooth-scroll.mp4',
    width: 1600,
    height: 900,
    duration: 34,
    accel: 2.2,
    decel: 2.8,
    fps: 30,
    crf: 22,
    quality: 90,
    poster: '',
    posterAt: 0.4,
    keepFrames: false,
    headed: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      opts.url = opts.url || arg;
      continue;
    }
    const next = () => argv[++i];
    switch (arg) {
      case '--out': opts.out = next(); break;
      case '--width': opts.width = Number(next()); break;
      case '--height': opts.height = Number(next()); break;
      case '--duration': opts.duration = Number(next()); break;
      case '--accel': opts.accel = Number(next()); break;
      case '--decel': opts.decel = Number(next()); break;
      case '--fps': opts.fps = Number(next()); break;
      case '--crf': opts.crf = Number(next()); break;
      case '--quality': opts.quality = Number(next()); break;
      case '--poster': opts.poster = next(); break;
      case '--poster-at': opts.posterAt = Number(next()); break;
      case '--keep-frames': opts.keepFrames = true; break;
      case '--headed': opts.headed = true; break;
      default: throw new Error(`Unknown option: ${arg}`);
    }
  }
  if (!opts.url) {
    throw new Error('Usage: node scripts/record-smooth-scroll.mjs <url> --out <file.mp4>');
  }
  if (opts.duration <= opts.accel + opts.decel) {
    throw new Error('--duration must be greater than --accel + --decel');
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
const CHROME =
  process.env.CHROME_PATH ||
  (process.platform === 'win32'
    ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
    : process.platform === 'darwin'
      ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
      : 'google-chrome');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const log = (...args) => console.log('[record]', ...args);

/* ------------------------------------------------------------------ */
/* CDP plumbing                                                        */
/* ------------------------------------------------------------------ */

const port = 9500 + (process.pid % 250);
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bm-smooth-scroll-'));
const framesDir = path.join(workDir, 'frames');
const userDir = path.join(workDir, 'profile');
fs.mkdirSync(framesDir, { recursive: true });
fs.mkdirSync(userDir, { recursive: true });

const chrome = spawn(
  CHROME,
  [
    ...(opts.headed ? [] : ['--headless=new']),
    '--disable-gpu-sandbox',
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    `--window-size=${opts.width},${opts.height}`,
    '--force-device-scale-factor=1',
    '--force-color-profile=srgb',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--autoplay-policy=no-user-gesture-required',
    '--lang=ar',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDir}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

let ws;
let msgId = 0;
const pending = new Map();
const handlers = new Map();

function send(method, params = {}) {
  const id = ++msgId;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

function on(method, handler) {
  handlers.set(method, handler);
}

async function evaluate(expression, awaitPromise = false) {
  const res = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise,
  });
  if (res.exceptionDetails) {
    throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
  }
  return res.result?.value;
}

async function waitFor(expression, timeoutMs, intervalMs = 250) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      if (await evaluate(expression)) return true;
    } catch {
      /* navigation in flight */
    }
    await sleep(intervalMs);
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Page helpers                                                        */
/* ------------------------------------------------------------------ */

async function wheel(deltaY) {
  await send('Input.dispatchMouseEvent', {
    type: 'mouseWheel',
    x: Math.round(opts.width / 2),
    y: Math.round(opts.height / 2),
    deltaX: 0,
    deltaY,
    pointerType: 'mouse',
  });
}

async function settleFontsAndImages() {
  await evaluate('document.fonts.ready.then(() => true)', true);
  await evaluate(`(() => {
    for (const img of document.images) {
      img.loading = 'eager';
      if (img.decode) img.decode().catch(() => {});
    }
    return document.images.length;
  })()`);
  // Wait until every <img> has finished loading or failed, up to 25s.
  await waitFor(
    `[...document.images].every((img) => img.complete)`,
    25000,
    400,
  );
}

/**
 * Wheels through the entire document to trigger lazy images, scroll-mounted
 * sections and ScrollTrigger reveals, then waits for decoding to finish.
 */
async function warmUp() {
  const total = await evaluate(
    'Math.max(0, Math.round(document.documentElement.scrollHeight - window.innerHeight))',
  );
  log(`warm-up: page is ${total + opts.height}px tall, scrolling through ${total}px`);
  const step = Math.round(opts.height * 0.65);
  const steps = Math.max(1, Math.ceil(total / step));
  for (let i = 0; i < steps; i++) {
    await wheel(step);
    await sleep(Math.max(40, Math.min(160, 180000 / total)));
  }
  // Let Lenis / native scroll reach the bottom, then finish every image.
  await waitFor(
    `window.scrollY >= ${total} - 4`,
    6000,
    200,
  );
  await settleFontsAndImages();
  const stats = await evaluate(`(() => {
    const imgs = [...document.images];
    return {
      images: imgs.length,
      loaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length,
      broken: imgs.filter((i) => i.complete && i.naturalWidth === 0).length,
      height: document.documentElement.scrollHeight,
    };
  })()`);
  log(`warm-up done: ${stats.loaded}/${stats.images} images ready, height ${stats.height}px`);
  await sleep(1200);
}

/** Returns the page to the top, from the bottom of the warm-up pass. */
async function wheelToTop() {
  let y = await evaluate('Math.round(window.scrollY)');
  let guard = 0;
  while (y > 2 && guard++ < 80) {
    await wheel(-Math.max(1200, Math.round(y * 0.8)));
    await sleep(180);
    y = await evaluate('Math.round(window.scrollY)');
  }
  await waitFor('window.scrollY <= 2', 4000, 150);
}

/**
 * Velocity (px/s) for the recording pass: smoothstep ease-in, constant
 * cruise, smoothstep ease-out. Integrates exactly to `distance` over T.
 */
function makeVelocity(distance, duration, accel, decel) {
  const cruise = distance / (duration - accel / 2 - decel / 2);
  const smooth = (x) => x * x * (3 - 2 * x);
  return (t) => {
    if (t < accel) return cruise * smooth(t / accel);
    if (t > duration - decel) return cruise * (1 - smooth((t - (duration - decel)) / decel));
    return cruise;
  };
}

/* ------------------------------------------------------------------ */
/* Screencast                                                          */
/* ------------------------------------------------------------------ */

let frameSeq = 0;
const frames = [];
let recordStart = 0;

on('Page.screencastFrame', (params) => {
  const file = path.join(framesDir, `f_${String(++frameSeq).padStart(5, '0')}.jpg`);
  const ts = params.metadata?.timestamp ?? Date.now() / 1000;
  if (!recordStart) recordStart = ts;
  try {
    fs.writeFileSync(file, Buffer.from(params.data, 'base64'));
    frames.push({ file, ts });
  } catch (err) {
    log('frame write failed:', err.message);
  }
  send('Page.screencastFrameAck', { sessionId: params.sessionId }).catch(() => {});
});

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function main() {
  log(`opening ${opts.url}`);

  // Connect to the page target.
  let target;
  for (let i = 0; i < 120; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
      if (target) break;
    } catch {
      /* browser still booting */
    }
    await sleep(150);
  }
  if (!target) throw new Error('Chrome did not expose a page target');

  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
      else p.resolve(msg.result);
    } else if (msg.method && handlers.has(msg.method)) {
      handlers.get(msg.method)(msg.params);
    }
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: opts.width,
    height: opts.height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
  });

  /* ---- Pass 1: cold visit + warm-up ------------------------------ */
  const navStart = Date.now();
  await send('Page.navigate', { url: opts.url });
  const loaded = await waitFor('document.readyState === "complete"', 90000, 400);
  log(`cold load: ${loaded ? 'complete' : 'timed out'} in ${((Date.now() - navStart) / 1000).toFixed(1)}s`);
  await sleep(1200);
  await wheelToTop().catch(() => {});
  await warmUp();

  /* ---- Pass 2: reload with warm cache, start clean from the top -- */
  await send('Page.reload', { ignoreCache: false });
  const reloaded = await waitFor('document.readyState === "complete"', 90000, 400);
  await sleep(900);
  await settleFontsAndImages();
  await waitFor('window.scrollY <= 2', 5000, 150);
  const readY = async () => evaluate('Math.round(window.scrollY)');
  if ((await readY()) > 2) await wheelToTop();
  // A short wheel-down / wheel-up nudge refreshes ScrollTrigger once on the
  // warm cache; the page is back at 0 before recording starts.
  await wheel(120);
  await sleep(650);
  await wheel(-120);
  await sleep(1300);
  if ((await readY()) > 1) {
    await wheelToTop();
    await sleep(700);
  }
  const maxScroll = await evaluate(
    'Math.max(0, Math.round(document.documentElement.scrollHeight - window.innerHeight))',
  );
  log(`warm reload: ${reloaded ? 'complete' : 'timed out'}, recording ${maxScroll}px in ${opts.duration}s`);
  if (maxScroll < 100) throw new Error('Page has no scrollable height');

  // Let the hero entrance motion finish before rolling.
  await sleep(1800);

  /* ---- Pass 3: record the eased scroll --------------------------- */
  frames.length = 0;
  frameSeq = 0;
  recordStart = 0;
  await send('Page.startScreencast', {
    format: 'jpeg',
    quality: opts.quality,
    maxWidth: opts.width,
    maxHeight: opts.height,
    everyNthFrame: 1,
  });
  await sleep(1500); // hold on the opening frame

  const velocity = makeVelocity(maxScroll, opts.duration, opts.accel, opts.decel);
  const started = Date.now();
  let last = started;
  let sentPx = 0;
  while (true) {
    const now = Date.now();
    const t = (now - started) / 1000;
    if (t >= opts.duration) break;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const delta = velocity(t) * dt;
    sentPx += delta;
    await wheel(delta);
    await sleep(14);
  }
  log(`scroll feed done: ${Math.round(sentPx)}px in ${((Date.now() - started) / 1000).toFixed(1)}s`);

  // Let Lenis / momentum settle, nudge the last few pixels to the footer, then hold.
  await waitFor(`window.scrollY >= ${maxScroll} - 40`, 6000, 150);
  const remaining = maxScroll - (await readY());
  if (remaining > 0) await wheel(remaining + 30);
  await waitFor(`window.scrollY >= ${maxScroll} - 2`, 4000, 150);
  await sleep(2000);

  await send('Page.stopScreencast');
  await sleep(300);
  const finalY = await readY();
  log(`recording done: ${frames.length} frames, final scrollY ${finalY}/${maxScroll}`);
  if (frames.length < opts.fps * 3) {
    throw new Error(`Too few frames captured (${frames.length}) — nothing to encode`);
  }

  // Persist frame metadata for debugging.
  fs.writeFileSync(
    path.join(workDir, 'frames.json'),
    JSON.stringify(frames.map((f) => ({ file: path.basename(f.file), ts: f.ts })), null, 2),
  );
  encode();
}

/* ------------------------------------------------------------------ */
/* Encode                                                              */
/* ------------------------------------------------------------------ */

function encode() {
  // Build an ffmpeg concat timeline from the actual frame timestamps.
  const lines = [];
  let maxGap = 0;
  for (let i = 0; i < frames.length; i++) {
    const cur = frames[i];
    const next = frames[i + 1];
    const gap = next ? Math.max(0.004, Math.min(0.4, next.ts - cur.ts)) : 0.05;
    if (next) maxGap = Math.max(maxGap, next.ts - cur.ts);
    lines.push(`file '${cur.file.replace(/\\/g, '/')}'`);
    lines.push(`duration ${gap.toFixed(4)}`);
  }
  // The last frame must be repeated so concat honours its duration.
  lines.push(`file '${frames[frames.length - 1].file.replace(/\\/g, '/')}'`);
  const listFile = path.join(workDir, 'frames.txt');
  fs.writeFileSync(listFile, lines.join('\n') + '\n');

  const filmDuration = frames[frames.length - 1].ts - frames[0].ts;
  log(
    `encoding ${frames.length} frames · ${filmDuration.toFixed(1)}s · ` +
      `${(frames.length / filmDuration).toFixed(1)} fps avg · max frame gap ${maxGap.toFixed(2)}s`,
  );

  fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
  execFileSync(
    FFMPEG,
    [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      '-f', 'concat',
      '-safe', '0',
      '-i', listFile,
      '-vf', `fps=${opts.fps},scale=in_range=full:out_range=tv:flags=lanczos,format=yuv420p`,
      '-an',
      '-c:v', 'libx264',
      '-preset', 'slow',
      '-crf', String(opts.crf),
      '-profile:v', 'high',
      '-pix_fmt', 'yuv420p',
      '-color_range', 'tv',
      '-colorspace', 'bt709',
      '-color_primaries', 'bt709',
      '-color_trc', 'bt709',
      '-g', String(opts.fps * 2),
      '-movflags', '+faststart',
      opts.out,
    ],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  );

  if (opts.poster) {
    fs.mkdirSync(path.dirname(path.resolve(opts.poster)), { recursive: true });
    execFileSync(
      FFMPEG,
      [
        '-y',
        '-hide_banner',
        '-loglevel', 'error',
        '-ss', String(opts.posterAt),
        '-i', opts.out,
        '-frames:v', '1',
        '-c:v', 'libwebp',
        '-quality', '86',
        opts.poster,
      ],
      { stdio: ['ignore', 'ignore', 'inherit'] },
    );
    log(`poster: ${opts.poster} (${(fs.statSync(opts.poster).size / 1024).toFixed(0)} KB)`);
  }

  const size = fs.statSync(opts.out).size;
  log(`film: ${path.resolve(opts.out)} — ${(size / 1048576).toFixed(2)} MB`);
  if (opts.keepFrames) {
    log(`frames kept in ${workDir}`);
  } else {
    cleanup();
  }
}

function cleanup() {
  try {
    fs.rmSync(workDir, { recursive: true, force: true });
  } catch {
    /* best effort */
  }
}

main()
  .catch((err) => {
    console.error('[record] failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      ws?.close();
    } catch {
      /* ignore */
    }
    try {
      chrome.kill();
    } catch {
      /* ignore */
    }
    await sleep(300);
    if (!opts.keepFrames) cleanup();
    process.exit(process.exitCode ?? 0);
  });
