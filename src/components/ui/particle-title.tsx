import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

/* ------------------------------------------------------------------ */
/* Matematica, tipi e palette                                          */
/* ------------------------------------------------------------------ */

type RGB = [number, number, number];
type Box = { x: number; y: number; w: number; h: number };
type Field = { cx: number; cy: number; rx: number; ry: number };
type Mode = 'smoke' | 'vortex' | 'sand' | 'burst' | 'sweep' | 'absorb';
type Blob = { rgb: RGB; a: number; fx: number; fy: number; fw: number; fh: number };
type Palette = { ink: RGB; page: RGB; blobs: Blob[] };

const MODES: Mode[] = ['smoke', 'vortex', 'sand', 'burst', 'sweep', 'absorb'];
/** Tempi in ms: pausa sul testo, sosta nel campo, viaggio di dissolvenza/raccolta. */
const TIMING = { hold: 2800, field: 650, travel: 2200 };
const INTRO_LEAD = 0.08;

/** Pila font del titolo: la stessa di `font-display` in tailwind.config.js. */
const FONT_DISPLAY =
  '"Fraunces", "Cormorant Garamond", "Noto Sans Arabic", "Noto Sans JP", "Noto Sans SC", Georgia, serif';

/** Palette chiara: carta calda Sillage, inchiostro bruno, aloni ottone e salvia. */
const LIGHT: Palette = {
  ink: [28, 25, 22],
  page: [245, 241, 233],
  blobs: [
    { rgb: [196, 164, 118], a: 0.5, fx: 0.01, fy: 0.02, fw: 0.64, fh: 0.86 },
    { rgb: [255, 252, 246], a: 0.85, fx: 0.44, fy: 0.18, fw: 0.52, fh: 0.72 },
    { rgb: [152, 170, 146], a: 0.34, fx: 0.34, fy: 0.44, fw: 0.46, fh: 0.58 },
  ],
};

/** Palette scura: fondo bruno notte, inchiostro avorio, bagliori bronzo e salvia. */
const DARK: Palette = {
  ink: [242, 236, 226],
  page: [18, 16, 14],
  blobs: [
    { rgb: [158, 124, 78], a: 0.5, fx: 0.01, fy: 0.02, fw: 0.64, fh: 0.86 },
    { rgb: [206, 174, 126], a: 0.3, fx: 0.44, fy: 0.18, fw: 0.52, fh: 0.72 },
    { rgb: [112, 134, 106], a: 0.32, fx: 0.34, fy: 0.44, fw: 0.46, fh: 0.58 },
  ],
};

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
const ease = (t: number) => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

function createModeBag(seed: number): () => Mode {
  const r = createRng(seed);
  let bag: Mode[] = [];
  let last: Mode | null = null;
  return () => {
    if (!bag.length) {
      bag = MODES.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag[bag.length - 1] === last) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    last = bag.pop() as Mode;
    return last;
  };
}

function blobStrength(b: Blob, A: Box, x: number, y: number) {
  const bw = b.fw * A.w;
  const bh = b.fh * A.h;
  const cx = A.x + b.fx * A.w + bw / 2;
  const cy = A.y + b.fy * A.h + bh / 2;
  return Math.max(0, 1 - Math.hypot((x - cx) / (bw / 2), (y - cy) / (bh / 2))) * b.a;
}

function rimMask(A: Box, x: number, y: number) {
  const r = Math.hypot((x - (A.x + A.w / 2)) / (A.w / 2), (y - (A.y + A.h / 2)) / (A.h / 2));
  return r < 0.55 ? 1 : r >= 1 ? 0 : 1 - (r - 0.55) / 0.45;
}

function glowAt(pal: Palette, A: Box, x: number, y: number): { c: RGB; s: number } {
  let [r, g, b] = pal.page;
  let vis = 0;
  const m = rimMask(A, x, y);
  for (const bl of pal.blobs) {
    const s = blobStrength(bl, A, x, y) * m;
    r = mix(r, bl.rgb[0], s);
    g = mix(g, bl.rgb[1], s);
    b = mix(b, bl.rgb[2], s);
    vis = Math.max(vis, s);
  }
  return { c: [r, g, b], s: vis };
}

function sampleFieldPoint(pal: Palette, rand: () => number, f: Field, A: Box) {
  let best: { x: number; y: number; c: RGB; s: number } | null = null;
  for (let k = 0; k < 4; k++) {
    const a = rand() * 6.2832;
    const q = Math.pow(rand(), 0.6);
    const x = f.cx + Math.cos(a) * f.rx * q;
    const y = f.cy + Math.sin(a) * f.ry * q;
    const g = glowAt(pal, A, x, y);
    if (!best || g.s > best.s) best = { x, y, c: g.c, s: g.s };
  }
  return best as { x: number; y: number; c: RGB; s: number };
}

/* ------------------------------------------------------------------ */
/* Impaginazione del testo sul canvas                                  */
/* ------------------------------------------------------------------ */

/** Punteggiatura che non deve mai finire da sola a inizio riga (testi CJK). */
const PUNCT_FINE_RIGA = new Set(['。', '、', '，', '．', '！', '？', '：', '；', '」', '』', '）', '】', '…']);

interface Layout {
  fs: number;
  lh: number;
  lines: string[];
}

/** Manda a capo il testo entro `maxWidth`, spezzando per caratteri le parole più larghe (CJK). */
function wrapAt(o: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const parole = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const righe: string[] = [];
  let riga = '';
  const chiudi = () => {
    if (riga) {
      righe.push(riga);
      riga = '';
    }
  };

  for (const parola of parole) {
    const prova = riga ? `${riga} ${parola}` : parola;
    if (o.measureText(prova).width <= maxWidth) {
      riga = prova;
      continue;
    }
    chiudi();
    if (o.measureText(parola).width <= maxWidth) {
      riga = parola;
      continue;
    }
    for (const ch of Array.from(parola)) {
      const test = riga + ch;
      if (riga && o.measureText(test).width > maxWidth && !PUNCT_FINE_RIGA.has(ch)) {
        righe.push(riga);
        riga = ch;
      } else {
        riga = test;
      }
    }
  }
  chiudi();
  return righe.length ? righe : [''];
}

/** Cerca la larghezza minima che mantiene lo stesso numero di righe: titoli più equilibrati. */
function wrapBalanced(o: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const base = wrapAt(o, text, maxWidth);
  // Senza spazi (cinese, giapponese) resta il riempimento naturale: niente righe forzate a metà parola.
  if (base.length <= 1 || !/\s/.test(text)) return base;
  let lo = 1;
  let hi = Math.floor(maxWidth);
  let best = base;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const prova = wrapAt(o, text, mid);
    if (prova.length <= base.length) {
      best = prova;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return best;
}

/** Trova la dimensione più grande che sta nel riquadro, andando a capo quando serve. */
function layoutText(
  o: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxHeight: number,
  fsMax: number,
  fontWeight: number,
  fontFamily: string,
): Layout {
  const fsMin = Math.min(18, Math.round(fsMax));
  let scelta: Layout = { fs: fsMin, lh: fsMin * 1.08, lines: wrapBalanced(o, text, maxWidth) };
  for (let fs = Math.round(fsMax); fs >= fsMin; fs -= 1) {
    o.font = `${fontWeight} ${fs}px ${fontFamily}`;
    const lines = wrapBalanced(o, text, maxWidth);
    const lh = fs * 1.08;
    scelta = { fs, lh, lines };
    if (lines.length * lh <= maxHeight) break;
  }
  return scelta;
}

/* ------------------------------------------------------------------ */
/* Motore canvas                                                       */
/* ------------------------------------------------------------------ */

type Cell = {
  rx: number; ry: number; rw: number; rh: number; hx: number; hy: number; nx: number; ny: number;
  r1: number; r2: number; r3: number; size: number; fx: number; fy: number; fc: RGB;
  lt: number; bend: number; pa: number;
  /** Piano precalcolato per la modalità corrente: ritardo e curvatura del viaggio. */
  pd: number; pbd: number;
  /** Scala di 12 colori inchiostro→alone, calcolata una volta per ciclo. */
  cols: string[];
};
type Phase = 'text' | 'dissolving' | 'field' | 'gathering';

function plan(mode: Mode, p: Cell, W: number, H: number) {
  // Su contenitori bassi (mobile) riduce la curvatura per non far uscire le particelle.
  const k = Math.max(0.6, Math.min(1, H / 360));
  switch (mode) {
    case 'smoke':
      return { delay: (1 - clamp(p.ny)) * 0.35 + p.r3 * 0.25, bend: (p.r1 - 0.5) * 150 * k };
    case 'vortex':
      return {
        delay: (Math.hypot(p.hx - W / 2, p.hy - H / 2) / Math.max(1, W)) * 0.9 + p.r3 * 0.15,
        bend: (p.r2 > 0.5 ? 1 : -1) * (90 + p.r1 * 140) * k,
      };
    case 'sand':
      return { delay: p.nx * 0.6 + p.r3 * 0.18, bend: (p.r1 - 0.5) * 60 * k };
    case 'burst':
      return { delay: p.r3 * 0.1, bend: (p.r2 - 0.5) * 26 * k };
    case 'sweep':
      return { delay: (1 - p.nx) * 0.6 + p.r3 * 0.18, bend: -(60 + p.r1 * 90) * k };
    default:
      return { delay: p.r1 * 0.55, bend: (p.r2 - 0.5) * 100 * k };
  }
}

function bowAt(a: [number, number], b: [number, number], bend: number, t: number) {
  const e = ease(t);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const bow = Math.sin(e * Math.PI) * bend;
  return [mix(a[0], b[0], e) + (-dy / L) * bow, mix(a[1], b[1], e) + (dx / L) * bow, e] as const;
}

const rgbStr = (a: RGB, b: RGB, t: number) => {
  const c = (i: number) => Math.max(0, Math.min(255, Math.round(mix(a[i], b[i], t))));
  return `rgb(${c(0)},${c(1)},${c(2)})`;
};

const css = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

type Engine = { setActive: (on: boolean) => void; resize: () => void; destroy: () => void };

interface EngineOptions {
  maxFontSize: number;
  fontWeight: number;
  fontFamily: string;
  align: 'center' | 'start';
}

function createEngine(cv: HTMLCanvasElement, text: string, pal: Palette, opts: EngineOptions): Engine | null {
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  const g = ctx;
  const textCv = document.createElement('canvas');
  const nextMode = createModeBag((Date.now() & 0xffff) ^ 0x5a5a);
  let W = 0;
  let H = 0;
  let dpr = 1;
  let field: Field = { cx: 0, cy: 0, rx: 0, ry: 0 };
  let box: Box = { x: 0, y: 0, w: 0, h: 0 };
  let parts: Cell[] = [];
  let phase: Phase = 'gathering';
  let mode: Mode = nextMode();
  let phaseStart = 0;
  let raf = 0;
  let timer = 0;
  let lastDraw = 0;
  let intro = true;
  let active = true;
  let destroyed = false;

  function reroll() {
    const r = createRng((Math.random() * 1e9) | 0);
    for (const p of parts) {
      const q = sampleFieldPoint(pal, r, field, box);
      p.fx = q.x;
      p.fy = q.y;
      p.fc = q.c;
      // Piano e colori si calcolano qui una volta sola: il fotogramma non alloca più nulla.
      const pl = plan(mode, p, W, H);
      p.pd = pl.delay;
      p.pbd = pl.bend;
      const cols: string[] = new Array(12);
      for (let k = 0; k < 12; k++) cols[k] = rgbStr(pal.ink, q.c, smooth(k / 11 / 0.6));
      p.cols = cols;
    }
  }

  function build() {
    W = cv.clientWidth;
    H = cv.clientHeight;
    if (W < 2 || H < 2) {
      parts = [];
      return;
    }
    // DPR 1.5: a schermo le particelle sono identiche, il canvas disegna il 44% di pixel in meno.
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(W * dpr));
    cv.height = Math.max(1, Math.round(H * dpr));
    textCv.width = cv.width;
    textCv.height = cv.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    box = { x: 0, y: 0, w: W, h: H };
    field = { cx: W / 2, cy: H / 2, rx: Math.min(560, W * 0.4), ry: Math.min(240, H * 0.3) };

    // 1. Testo su un canvas fuori schermo: più righe, dimensione scelta per stare nel riquadro.
    const o = textCv.getContext('2d') as CanvasRenderingContext2D;
    o.setTransform(dpr, 0, 0, dpr, 0, 0);
    o.clearRect(0, 0, W, H);
    const dir: CanvasDirection = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
    o.direction = dir;
    const start = opts.align === 'start';
    // Con `start` il titolo tocca il bordo del blocco come il testo sotto; a centro ha aria ai lati.
    const padX = start ? 4 : Math.max(14, Math.min(28, W * 0.04));
    const padY = Math.max(10, H * 0.07);
    const fsMax = Math.max(18, Math.min(opts.maxFontSize, W * 0.085));
    const layout = layoutText(o, text, W - padX * 2, H - padY * 2, fsMax, opts.fontWeight, opts.fontFamily);
    const { fs, lh, lines } = layout;
    const primaY = H / 2 - ((lines.length - 1) * lh) / 2;
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.fillStyle = `rgba(${pal.ink.join(',')},.95)`;
    o.font = `${opts.fontWeight} ${fs}px ${opts.fontFamily}`;
    lines.forEach((riga, i) => {
      const m = o.measureText(riga);
      const x = start
        ? dir === 'rtl'
          ? W - padX - m.actualBoundingBoxRight
          : padX + m.actualBoundingBoxLeft
        : W / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
      o.fillText(riga, x, primaY + i * lh);
    });

    // 2. Campiona i pixel del testo e li trasforma in particelle.
    const Y0 = Math.max(0, Math.floor((primaY - fs * 1.1) * dpr));
    const Y1 = Math.min(cv.height, Math.ceil((primaY + (lines.length - 1) * lh + fs * 1.1) * dpr));
    const d = o.getImageData(0, 0, cv.width, cv.height).data;
    const cap = W < 640 ? 800 : 1100;
    let cs = Math.max(2, Math.round(3 * dpr));
    let pts: number[][] = [];
    for (;;) {
      pts = [];
      for (let y = Y0; y < Y1; y += cs) {
        for (let x = 0; x < cv.width; x += cs) {
          const w = Math.min(cs, cv.width - x);
          const h = Math.min(cs, cv.height - y);
          let hit = false;
          for (let yy = y; yy < y + h && !hit; yy++) {
            for (let xx = x; xx < x + w; xx++) {
              if (d[(yy * cv.width + xx) * 4 + 3] > 0) {
                hit = true;
                break;
              }
            }
          }
          if (hit) pts.push([x, y, w, h]);
        }
      }
      if (pts.length <= cap) break;
      cs++;
    }
    if (!pts.length) {
      parts = [];
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      return;
    }
    let minX = 1e9;
    let maxX = -1e9;
    for (const p of pts) {
      p[4] = (p[0] + p[2] / 2) / dpr;
      p[5] = (p[1] + p[3] / 2) / dpr;
      if (p[4] < minX) minX = p[4];
      if (p[4] > maxX) maxX = p[4];
    }
    const altezzaBlocco = Math.max(1, (lines.length - 1) * lh + fs);
    const r = createRng(7);
    parts = pts.map((p) => {
      const u = r();
      const size = u < 0.62 ? 0.9 + r() * 0.8 : u < 0.9 ? 1.8 + r() * 1.4 : 3.4 + r() * 3.2;
      return {
        rx: p[0],
        ry: p[1],
        rw: p[2],
        rh: p[3],
        hx: p[4],
        hy: p[5],
        nx: (p[4] - minX) / Math.max(1, maxX - minX),
        ny: clamp((p[5] - (primaY - fs / 2)) / altezzaBlocco),
        r1: r(),
        r2: r(),
        r3: r(),
        size,
        fx: 0,
        fy: 0,
        fc: [0, 0, 0] as RGB,
        lt: 0,
        bend: 0,
        pa: 0,
        pd: 0,
        pbd: 0,
        cols: [],
      };
    });
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    reroll();
  }

  function drawRealText() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    g.globalAlpha = 1;
    g.drawImage(textCv, 0, 0);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame(now: number) {
    raf = 0;
    const lead = intro && phase === 'gathering' ? INTRO_LEAD : 0;
    const prog = clamp((now - phaseStart) / TIMING.travel + lead);
    // Al massimo ~60 fotogrammi al secondo: sui display a 120 Hz il viaggio resta fluido
    // senza raddoppiare il lavoro di disegno.
    if (now - lastDraw >= 15.5 || prog >= 1) {
      lastDraw = now;
      const out = phase === 'dissolving';
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      for (const p of parts) {
        const lt = clamp((prog - p.pd * 0.55) / 0.45);
        p.lt = lt;
        p.pa = out ? 1 - smooth(lt / 0.18) : smooth((lt - 0.82) / 0.18);
        if (p.pa <= 0.002) continue;
        g.globalAlpha = p.pa;
        g.drawImage(textCv, p.rx, p.ry, p.rw, p.rh, p.rx, p.ry, p.rw, p.rh);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const p of parts) {
        const lt = p.lt;
        if (lt <= 0 || lt >= 1) continue;
        const a: [number, number] = out ? [p.hx, p.hy] : [p.fx, p.fy];
        const b: [number, number] = out ? [p.fx, p.fy] : [p.hx, p.hy];
        const q = bowAt(a, b, out ? p.pbd : -p.pbd, lt);
        const e = out ? q[2] : 1 - q[2];
        let alpha = 0.1 + 0.9 * (1 - smooth((e - 0.45) / 0.55));
        alpha *= out ? 1 - smooth((lt - 0.85) / 0.15) : smooth(lt / 0.15) * (1 - p.pa);
        if (alpha <= 0.004) continue;
        g.globalAlpha = Math.min(1, alpha);
        g.fillStyle = p.cols[Math.round(e * 11)] ?? p.cols[0] ?? '';
        g.beginPath();
        g.arc(q[0], q[1], (p.size * mix(1, 1.7, smooth(e))) / 2, 0, 6.2832);
        g.fill();
      }
      g.globalAlpha = 1;
    }
    if (prog < 1) raf = requestAnimationFrame(frame);
    else advance();
  }

  function stopWork() {
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function enter(next: Phase) {
    phase = next;
    phaseStart = performance.now();
    stopWork();
    if (!active || destroyed) return;
    if (next === 'text') {
      intro = false;
      drawRealText();
      timer = window.setTimeout(advance, TIMING.hold);
    } else if (next === 'field') {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      timer = window.setTimeout(advance, TIMING.field);
    } else {
      if (next === 'dissolving') {
        mode = nextMode();
        reroll();
      }
      lastDraw = 0;
      frame(performance.now());
    }
  }

  function advance() {
    enter(phase === 'text' ? 'dissolving' : phase === 'dissolving' ? 'field' : phase === 'field' ? 'gathering' : 'text');
  }

  build();
  enter('gathering');
  return {
    setActive(on) {
      if (on === active || destroyed) return;
      active = on;
      if (on) enter(phase);
      else stopWork();
    },
    resize() {
      if (destroyed) return;
      stopWork();
      build();
      if (active) enter(phase);
      else if (phase === 'text') drawRealText();
    },
    destroy() {
      destroyed = true;
      active = false;
      stopWork();
    },
  };
}

/* ------------------------------------------------------------------ */
/* Hook di ambiente                                                    */
/* ------------------------------------------------------------------ */

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduce(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduce;
}

/**
 * Dispositivi touch, tablet e schermi sotto i 1024px: il titolo resta testo reale,
 * nitido e immediato, senza canvas né particelle (meno lavoro per CPU e batteria).
 */
function useLowPower() {
  const query = '(hover: none), (pointer: coarse), (max-width: 1023px)';
  const [low, setLow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setLow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return low;
}

/** Scuro quando `<html>` porta `.dark` (o `data-theme="dark"`); altrimenti segue il sistema. */
function leggiTemaScuro(): boolean {
  const root = document.documentElement;
  const esplicito =
    root.classList.contains('dark') || root.dataset.theme === 'dark'
      ? true
      : root.classList.contains('light') || root.dataset.theme === 'light'
        ? false
        : null;
  if (esplicito !== null) return esplicito;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function useIsDark() {
  const [dark, setDark] = useState(() => (typeof document === 'undefined' ? false : leggiTemaScuro()));
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => setDark(leggiTemaScuro());
    on();
    const mo = new MutationObserver(on);
    mo.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    mq.addEventListener('change', on);
    return () => {
      mo.disconnect();
      mq.removeEventListener('change', on);
    };
  }, []);
  return dark;
}

/* ------------------------------------------------------------------ */
/* Componente React                                                    */
/* ------------------------------------------------------------------ */

export interface ParticleTitleProps {
  /** Testo completo del titolo: usato dal canvas e come testo accessibile. */
  text: string;
  /** Tag del titolo reale nel DOM (default `h2`). */
  as?: 'h1' | 'h2' | 'h3' | 'h4';
  /** Contenuto del titolo reale (es. con enfasi): default `text`. */
  children?: ReactNode;
  /** Classi del contenitore esterno (es. margini). */
  className?: string;
  /** Altezza del blocco animato (classi Tailwind). */
  heightClassName?: string;
  /** Classi del titolo mostrato quando `prefers-reduced-motion` è attivo. */
  headingClassName?: string;
  /** Dimensione massima del testo disegnato sul canvas, in px. */
  maxFontSize?: number;
  /** Peso del font sul canvas (default 500, come il titolo del hero). */
  fontWeight?: number;
  /** Famiglia font per il canvas. */
  fontFamily?: string;
  /** `center` (default) centra le righe nel riquadro; `start` le allinea al bordo iniziale (LTR: sinistra, RTL: destra). */
  align?: 'center' | 'start';
}

/**
 * Particle Title — titolo che si dissolve in polvere luminosa e si ricompone.
 * Adattamento per Sillage del componente di @yingwuyi6l6 (21st.dev):
 * stesso motore canvas e sei modalità di dissolvenza, con testo su più righe
 * mandato a capo automaticamente, palette carta/inchiostro/ottone del sito,
 * titolo reale accessibile (sr-only) e versione statica con movimento ridotto.
 */
export function ParticleTitle({
  text,
  as: Tag = 'h2',
  children,
  className,
  heightClassName = 'h-[240px] sm:h-[280px] lg:h-[300px]',
  headingClassName = 'font-display text-3xl font-medium leading-tight tracking-tight text-ink sm:text-4xl',
  maxFontSize = 58,
  fontWeight = 500,
  fontFamily = FONT_DISPLAY,
  align = 'center',
}: ParticleTitleProps) {
  const reduce = usePrefersReducedMotion();
  const lowPower = useLowPower();
  const dark = useIsDark();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statico = reduce || lowPower;

  useEffect(() => {
    const cv = canvasRef.current;
    if (statico || !cv) return;
    const pal = dark ? DARK : LIGHT;
    const engine = createEngine(cv, text, pal, { maxFontSize, fontWeight, fontFamily, align });
    if (!engine) return;

    let alive = true;
    let visible = true;
    let size = `${cv.clientWidth}x${cv.clientHeight}`;
    const sync = () => engine.setActive(visible && !document.hidden);
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? true;
      sync();
    });
    io.observe(cv);
    let rz = 0;
    const ro = new ResizeObserver(() => {
      const next = `${cv.clientWidth}x${cv.clientHeight}`;
      if (next === size) return;
      size = next;
      clearTimeout(rz);
      rz = window.setTimeout(() => engine.resize(), 200);
    });
    ro.observe(cv);
    document.addEventListener('visibilitychange', sync);
    sync();

    // Se il font del titolo arriva dopo il primo disegno, ricostruisce le particelle col font giusto.
    const refresh = () => {
      if (alive) engine.resize();
    };
    const fontSpec = `${fontWeight} 48px ${fontFamily}`;
    if (typeof document.fonts !== 'undefined' && !document.fonts.check(fontSpec, text)) {
      document.fonts.load(fontSpec, text).then(refresh, refresh);
    }

    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', sync);
      clearTimeout(rz);
      io.disconnect();
      ro.disconnect();
      engine.destroy();
    };
  }, [statico, dark, text, maxFontSize, fontWeight, fontFamily, align]);

  if (statico) {
    return <Tag className={cn(headingClassName, className)}>{children ?? text}</Tag>;
  }

  const pal = dark ? DARK : LIGHT;
  return (
    <div className={cn('relative', className)}>
      <div className={cn('relative isolate flex w-full items-center justify-center overflow-hidden', heightClassName)}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            WebkitMaskImage: 'radial-gradient(closest-side, #000 55%, transparent 100%)',
            maskImage: 'radial-gradient(closest-side, #000 55%, transparent 100%)',
          }}
        >
          {pal.blobs.map((b, i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                left: `${b.fx * 100}%`,
                top: `${b.fy * 100}%`,
                width: `${b.fw * 100}%`,
                height: `${b.fh * 100}%`,
                background: `radial-gradient(closest-side, ${css(b.rgb, b.a)}, ${css(b.rgb, 0)} 100%)`,
              }}
            />
          ))}
        </div>

        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />

        <Tag className="sr-only">{children ?? text}</Tag>
      </div>
    </div>
  );
}

export default ParticleTitle;
