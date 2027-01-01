import * as React from "react";
import { createPortal } from "react-dom";

/**
 * Product Rail Gallery — adattamento per Sillage.
 *
 * Base: "Product Rail Gallery – Fashion Store Hero Section" di @dhxwhy
 * (https://21st.dev/@dhxwhy/components/product-rail-gallery), ridotto ai soli
 * flaconi fotografici: niente illustrazioni di capi, niente grucce disegnate.
 * Fisica del binario, rotazione in prospettiva, trascinamento, carosello
 * touch, tastiera, autoplay e modale di dettaglio restano quelli originali.
 */

export interface ProfumoRailItem {
  id: string;
  /** Nome accessibile, didascalia e titolo del dettaglio. */
  name: string;
  description?: string;
  /** Foto del flacone: cut-out trasparente verticale, ancorato in alto. */
  image: string;
  /** Foto del retro; se assente si riusa `image` non specchiata. */
  backImage?: string;
  /** Etichetta pendente (es. prezzo o concentrazione). */
  tag?: string;
  /** Fatti brevi elencati nel dettaglio. */
  details?: string[];
  /** Link alla scheda completa (es. `#/profumo/creed-aventus`). */
  href?: string;
}

export interface ProfumoRailLabels {
  front: string;
  back: string;
  close: string;
  show: string;
}

export interface ProfumoRailHeroProps extends React.ComponentProps<"section"> {
  items: ProfumoRailItem[];
  eyebrow?: string;
  heading?: string;
  /** Mostrata sotto il binario quando nessun flacone è in primo piano. */
  caption?: string;
  /** Call to action sotto la didascalia. */
  action?: React.ReactNode;
  /** Porta i flaconi in primo piano uno alla volta finché l'utente non interagisce. */
  autoplay?: boolean;
  /** Millisecondi in cui ogni flacone resta in primo piano durante l'autoplay. */
  interval?: number;
  labels?: ProfumoRailLabels;
  onOpenChange?: (index: number | null) => void;
  /** Testo del link alla scheda nel dettaglio. */
  detailLinkLabel?: string;
  /** Descrizione del ruolo (aria-roledescription) della rastrelliera. */
  roleDescription?: string;
}

const VB_W = 200;
const VB_H = 310;
const ASPECT = VB_W / VB_H;
const HOOK_TOP = 4;
const RAIL_R = 4.6;
const REST = -70;
const PERSPECTIVE = 1100;
const GAP = 0.035;
const MAX_H = 400;
const MIN_WIDE_H = 200;
const CAROUSEL_H = 340;
const SIDE_W = 0.4;

const DEFAULT_LABELS: ProfumoRailLabels = { front: "Fronte", back: "Retro", close: "Chiudi", show: "Mostra" };
const DEFAULT_DETAIL_LINK = "Apri la scheda completa";

const RAIL_METAL =
  "linear-gradient(to bottom, color-mix(in oklab, rgb(var(--c-brass)) 32%, white) 0%, color-mix(in oklab, rgb(var(--c-brass)) 12%, white) 18%, color-mix(in oklab, rgb(var(--c-brass)) 72%, white) 38%, rgb(var(--c-brass)) 62%, color-mix(in oklab, rgb(var(--c-brass)) 60%, black) 100%)";
const BRACKET_METAL =
  "linear-gradient(to right, color-mix(in oklab, rgb(var(--c-brass)) 55%, white), rgb(var(--c-brass)) 55%, color-mix(in oklab, rgb(var(--c-brass)) 60%, black)))";
const CORD_METAL =
  "linear-gradient(to right, color-mix(in oklab, rgb(var(--c-brass)) 45%, white), rgb(var(--c-brass)), color-mix(in oklab, rgb(var(--c-brass)) 55%, black)))";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function lambert(angle: number) {
  const r = (angle * Math.PI) / 180;
  const diffuse = Math.max(0, Math.sin(r) * 0.42 + Math.cos(r) * 0.91);
  return 0.66 + 0.34 * diffuse;
}

function Photo({ src, alt, flip = false }: { src: string; alt: string; flip?: boolean }) {
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      decoding="async"
      className="pointer-events-none absolute inset-0 size-full select-none object-contain object-top"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    />
  );
}

type Sim = {
  x: number[]; vx: number[]; tx: number[]; px: number[];
  turn: number[]; vturn: number[]; tturn: number[];
  swing: number[]; vswing: number[];
  tag: number[]; vtag: number[];
  drag: number; grab: number; free: number; last: number; raf: number;
};

function emptySim(): Sim {
  return { x: [], vx: [], tx: [], px: [], turn: [], vturn: [], tturn: [], swing: [], vswing: [], tag: [], vtag: [], drag: -1, grab: 0, free: 0, last: 0, raf: 0 };
}

function footprint(h: number, angle: number, sideW = SIDE_W) {
  const e = clamp(1 - angle / REST, 0, 1);
  const ease = e * e * (3 - 2 * e);
  return h * ASPECT * (sideW + (0.94 - sideW) * ease);
}

export function ProfumoRailHero({
  items,
  eyebrow,
  heading,
  caption,
  action,
  autoplay = false,
  interval = 2600,
  labels = DEFAULT_LABELS,
  onOpenChange,
  detailLinkLabel = DEFAULT_DETAIL_LINK,
  roleDescription = "rastrelliera di profumi",
  className,
  ...rest
}: ProfumoRailHeroProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const count = items.length;
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const slots = React.useRef<(HTMLButtonElement | null)[]>([]);
  const swings = React.useRef<(HTMLSpanElement | null)[]>([]);
  const turns = React.useRef<(HTMLSpanElement | null)[]>([]);
  const drapes = React.useRef<(HTMLSpanElement | null)[]>([]);
  const shades = React.useRef<(HTMLSpanElement | null)[]>([]);
  const shadows = React.useRef<(HTMLSpanElement | null)[]>([]);
  const tags = React.useRef<(HTMLSpanElement | null)[]>([]);
  const sim = React.useRef(emptySim());
  const [size, setSize] = React.useState({ width: 0, h: 300, carousel: false });
  const [active, setActive] = React.useState<number | null>(null);
  const [focusIndex, setFocusIndex] = React.useState(0);
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const [reduced, setReduced] = React.useState(false);
  const [playing, setPlaying] = React.useState(autoplay);
  const [lifted, setLifted] = React.useState<number | null>(null);
  const returnFocus = React.useRef<number | null>(null);
  const pendingOpen = React.useRef(-1);
  const pointer = React.useRef({ id: -1, index: -1, x: 0, y: 0, t: 0, moved: false, kind: "", swipe: 0, lastX: 0, lastT: 0, v: 0 });
  const live = React.useRef({ active: null as number | null, size, reduced, count, openIndex: null as number | null, carouselIndex: 0 });
  live.current = { ...live.current, active, size, reduced, count, openIndex };

  const carouselIndex = size.carousel ? (active ?? live.current.carouselIndex) : null;

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    setPlaying(autoplay);
  }, [autoplay]);

  // Su touch/tablet l'autoplay si ferma: niente carosello che gira da solo e
  // niente fisica in rAF mentre l'utente legge. Riparte solo se l'utente tocca una voce.
  React.useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    const update = () => {
      if (mq.matches) setPlaying(false);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  React.useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = (width: number) => {
      const restK = footprint(1, REST) + GAP;
      const activeK = footprint(1, 0) + GAP;
      const fit = (width - 24) / (Math.max(1, count) * restK + (activeK - restK));
      const carousel = fit < MIN_WIDE_H;
      const h = carousel ? Math.min(CAROUSEL_H, Math.max(220, width * 0.86)) : Math.min(MAX_H, fit);
      setSize((old) => (Math.abs(old.width - width) < 0.5 && old.carousel === carousel && Math.abs(old.h - h) < 0.5 ? old : { width, h: Math.round(h), carousel }));
    };
    measure(stage.clientWidth);
    const observer = new ResizeObserver((entries) => {
      const box = entries[0];
      if (box) measure(box.contentRect.width);
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [count]);

  const targets = React.useCallback(
    (h: number, width: number, carousel: boolean, front: number | null) => {
      const feet = items.map((_, i) => footprint(h, i === front ? 0 : REST) + h * GAP);
      if (carousel) {
        const centre = front ?? 0;
        const xs = feet.map(() => 0);
        xs[centre] = width / 2;
        for (let i = centre + 1; i < feet.length; i++) xs[i] = (xs[i - 1] ?? 0) + ((feet[i - 1] ?? 0) + (feet[i] ?? 0)) / 2;
        for (let i = centre - 1; i >= 0; i--) xs[i] = (xs[i + 1] ?? 0) - ((feet[i + 1] ?? 0) + (feet[i] ?? 0)) / 2;
        return xs;
      }
      const total = feet.reduce((sum, f) => sum + f, 0);
      let cursor = (width - total) / 2;
      return feet.map((f) => {
        const x = cursor + f / 2;
        cursor += f;
        return x;
      });
    },
    [items],
  );

  const paint = React.useCallback((i: number) => {
    const s = sim.current;
    const { h } = live.current.size;
    const w = h * ASPECT;
    const slot = slots.current[i];
    if (!slot) return;
    const angle = s.turn[i] ?? REST;
    const swing = s.swing[i] ?? 0;
    slot.style.transform = `translate3d(${((s.x[i] ?? 0) - w / 2).toFixed(2)}px,0,0)`;
    const sw = swings.current[i];
    if (sw) sw.style.transform = `rotate(${swing.toFixed(3)}deg)`;
    const tu = turns.current[i];
    if (tu) tu.style.transform = `perspective(${PERSPECTIVE}px) rotateY(${angle.toFixed(2)}deg)`;
    const lag = clamp(-(s.vswing[i] ?? 0) * 0.018, -5, 5);
    const dr = drapes.current[i];
    if (dr) dr.style.setProperty("--drape", `${lag.toFixed(3)}deg`);
    const sh = shades.current[i];
    if (sh) sh.style.setProperty("--shade", (1 - lambert(angle)).toFixed(3));
    const shadow = shadows.current[i];
    if (shadow) shadow.style.transform = `translate3d(${(w * 0.05).toFixed(1)}px, ${(h * 0.035).toFixed(1)}px, 0) scaleX(${Math.max(0.12, Math.abs(Math.cos((angle * Math.PI) / 180))).toFixed(3)})`;
    const tag = tags.current[i];
    if (tag) tag.style.transform = `rotate(${(-12 + (s.tag[i] ?? 0)).toFixed(2)}deg)`;
  }, []);

  const step = React.useCallback(
    (now: number) => {
      const s = sim.current;
      const n = live.current.count;
      const dt = s.last ? Math.min(0.034, (now - s.last) / 1000) : 1 / 60;
      s.last = now;
      const { h, width, carousel } = live.current.size;
      let busy = false;
      const sub = 2;
      const sdt = dt / sub;
      for (let k = 0; k < sub; k++) {
        for (let i = 0; i < n; i++) {
          const before = s.vx[i] ?? 0;
          if (i !== s.drag) {
            const restoring = now > s.free;
            const stiff = restoring ? 130 : 0;
            const damp = restoring ? 2 * Math.sqrt(130) * 0.86 : 3.2;
            const ax = -stiff * ((s.x[i] ?? 0) - (s.tx[i] ?? 0)) - damp * before;
            s.vx[i] = before + ax * sdt;
            s.x[i] = (s.x[i] ?? 0) + (s.vx[i] ?? 0) * sdt;
          }
          const accel = ((s.vx[i] ?? 0) - before) / sdt;
          const ta = -150 * ((s.turn[i] ?? 0) - (s.tturn[i] ?? 0)) - 2 * Math.sqrt(150) * 0.78 * (s.vturn[i] ?? 0);
          s.vturn[i] = (s.vturn[i] ?? 0) + ta * sdt;
          s.turn[i] = (s.turn[i] ?? 0) + (s.vturn[i] ?? 0) * sdt;
          const sa = -24 * (s.swing[i] ?? 0) - 2.1 * (s.vswing[i] ?? 0) - clamp(accel, -6000, 6000) * 0.0045;
          s.vswing[i] = (s.vswing[i] ?? 0) + sa * sdt;
          s.swing[i] = clamp((s.swing[i] ?? 0) + (s.vswing[i] ?? 0) * sdt, -12, 12);
          const tagA = -46 * ((s.tag[i] ?? 0) - (s.swing[i] ?? 0) * 0.6) - 3.4 * (s.vtag[i] ?? 0) - (s.vswing[i] ?? 0) * 0.9;
          s.vtag[i] = (s.vtag[i] ?? 0) + tagA * sdt;
          s.tag[i] = clamp((s.tag[i] ?? 0) + (s.vtag[i] ?? 0) * sdt, -30, 30);
        }
        for (let pass = 0; pass < 2; pass++) {
          for (let i = 0; i < n - 1; i++) {
            const a = s.x[i] ?? 0;
            const b = s.x[i + 1] ?? 0;
            const minGap = (footprint(h, s.turn[i] ?? REST) + footprint(h, s.turn[i + 1] ?? REST)) / 2 + h * 0.012;
            const overlap = minGap - (b - a);
            if (overlap <= 0) continue;
            if (i === s.drag) s.x[i + 1] = b + overlap;
            else if (i + 1 === s.drag) s.x[i] = a - overlap;
            else {
              s.x[i] = a - overlap / 2;
              s.x[i + 1] = b + overlap / 2;
            }
            const va = s.vx[i] ?? 0;
            const vb = s.vx[i + 1] ?? 0;
            if (va > vb) {
              const shared = (va + vb) / 2;
              if (i !== s.drag) s.vx[i] = shared;
              if (i + 1 !== s.drag) s.vx[i + 1] = shared;
            }
          }
        }
        if (!carousel && n > 0) {
          const edge = h * 0.06;
          const first = edge + footprint(h, s.turn[0] ?? REST) / 2;
          const last = width - edge - footprint(h, s.turn[n - 1] ?? REST) / 2;
          if ((s.x[0] ?? 0) < first) {
            s.x[0] = first;
            s.vx[0] = Math.abs(s.vx[0] ?? 0) * 0.3;
          }
          if ((s.x[n - 1] ?? 0) > last) {
            s.x[n - 1] = last;
            s.vx[n - 1] = -Math.abs(s.vx[n - 1] ?? 0) * 0.3;
          }
        }
      }
      for (let i = 0; i < n; i++) {
        paint(i);
        if (
          Math.abs(s.vx[i] ?? 0) > 0.4 ||
          (now > s.free && Math.abs((s.x[i] ?? 0) - (s.tx[i] ?? 0)) > 0.25) ||
          Math.abs((s.turn[i] ?? 0) - (s.tturn[i] ?? 0)) > 0.05 ||
          Math.abs(s.vturn[i] ?? 0) > 0.05 ||
          Math.abs(s.swing[i] ?? 0) > 0.02 ||
          Math.abs(s.vswing[i] ?? 0) > 0.05 ||
          Math.abs(s.tag[i] ?? 0) > 0.05 ||
          Math.abs(s.vtag[i] ?? 0) > 0.08
        )
          busy = true;
      }
      if (s.drag >= 0 || now < s.free) busy = true;
      if (busy) s.raf = requestAnimationFrame(step);
      else {
        s.raf = 0;
        s.last = 0;
        for (let i = 0; i < n; i++) {
          if (now > s.free) s.x[i] = s.tx[i] ?? 0;
          s.swing[i] = 0;
          s.vswing[i] = 0;
          s.tag[i] = 0;
          s.vtag[i] = 0;
          paint(i);
        }
      }
    },
    [paint],
  );

  const kick = React.useCallback(() => {
    const s = sim.current;
    if (live.current.reduced) {
      for (let i = 0; i < live.current.count; i++) {
        s.x[i] = s.tx[i] ?? 0;
        s.turn[i] = s.tturn[i] ?? REST;
        s.vx[i] = 0;
        s.vturn[i] = 0;
        s.swing[i] = 0;
        s.vswing[i] = 0;
        paint(i);
      }
      return;
    }
    if (!s.raf) {
      s.last = 0;
      s.raf = requestAnimationFrame(step);
    }
  }, [paint, step]);

  const impulse = React.useCallback(
    (i: number, amount: number) => {
      const s = sim.current;
      if (live.current.reduced || i < 0 || i >= live.current.count) return;
      s.vswing[i] = (s.vswing[i] ?? 0) + amount;
      kick();
    },
    [kick],
  );

  React.useLayoutEffect(() => {
    if (!size.width) return;
    const s = sim.current;
    const front = size.carousel ? (active ?? live.current.carouselIndex) : active;
    const xs = targets(size.h, size.width, size.carousel, front);
    const fresh = s.x.length !== count;
    for (let i = 0; i < count; i++) {
      s.tx[i] = (xs[i] ?? 0) + (size.carousel ? pointer.current.swipe : 0);
      s.tturn[i] = i === front ? 0 : REST;
      if (fresh || reduced) {
        s.x[i] = s.tx[i] ?? 0;
        s.vx[i] = 0;
        s.px[i] = 0;
        s.turn[i] = s.tturn[i] ?? REST;
        s.vturn[i] = 0;
        s.swing[i] = s.swing[i] ?? 0;
        s.vswing[i] = s.vswing[i] ?? 0;
        s.tag[i] = 0;
        s.vtag[i] = 0;
      }
    }
    if (fresh) {
      s.x.length = count;
      for (let i = 0; i < count; i++) paint(i);
    }
    kick();
  }, [size, active, count, reduced, targets, paint, kick]);

  // Breve "spazzolata" d'ingresso sui flaconi appena misurati.
  const brushed = React.useRef(false);
  React.useEffect(() => {
    if (!size.width || brushed.current || reduced) return;
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    brushed.current = true;
    const timers = items.map((_, i) => window.setTimeout(() => impulse(i, 46 - i * 2.5), 120 + i * 55));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [size.width, reduced, items, impulse]);

  React.useEffect(
    () => () => {
      cancelAnimationFrame(sim.current.raf);
      sim.current.raf = 0;
    },
    [],
  );

  React.useLayoutEffect(() => {
    if (openIndex !== null || lifted !== null || returnFocus.current === null) return;
    const index = returnFocus.current;
    returnFocus.current = null;
    slots.current[index]?.focus({ preventScroll: true });
  }, [openIndex, lifted]);

  const choose = React.useCallback(
    (index: number | null) => {
      setActive((old) => {
        if (old === index) return old;
        if (index !== null) {
          impulse(index - 1, -30);
          impulse(index + 1, 30);
        }
        if (old !== null && old !== index) {
          impulse(old - 1, 14);
          impulse(old + 1, -14);
        }
        if (index !== null) live.current.carouselIndex = index;
        return index;
      });
    },
    [impulse],
  );

  const stop = React.useCallback(() => setPlaying(false), []);

  React.useEffect(() => {
    if (!playing || reduced || openIndex !== null || count === 0 || !size.width) return;
    let timer = window.setTimeout(function advance() {
      const current = live.current.active;
      choose(current === null ? 0 : (current + 1) % live.current.count);
      timer = window.setTimeout(advance, interval);
    }, active === null ? 1100 : interval);
    return () => window.clearTimeout(timer);
  }, [playing, reduced, openIndex, count, interval, size.width, choose, active]);

  const open = React.useCallback(
    (index: number) => {
      stop();
      setActive(index);
      setOpenIndex(index);
      onOpenChange?.(index);
    },
    [onOpenChange, stop],
  );

  const close = React.useCallback(() => {
    setOpenIndex(null);
    onOpenChange?.(null);
  }, [onOpenChange]);

  function nearest(clientX: number, clientY: number) {
    const stage = stageRef.current;
    if (!stage) return null;
    const box = stage.getBoundingClientRect();
    const x = clientX - box.left;
    const y = clientY - box.top;
    const { h } = live.current.size;
    if (y < 0 || y > h + 46) return null;
    const s = sim.current;
    let best: number | null = null;
    let distance = Infinity;
    for (let i = 0; i < live.current.count; i++) {
      const half = footprint(h, s.turn[i] ?? REST) / 2 + 4;
      const d = Math.abs(x - (s.x[i] ?? 0));
      if (d < half && d < distance) {
        best = i;
        distance = d;
      }
    }
    return best;
  }

  const onPointerMove = (event: React.PointerEvent) => {
    const p = pointer.current;
    const s = sim.current;
    const stage = stageRef.current;
    if (p.id === event.pointerId && stage) {
      const dx = event.clientX - p.x;
      const now = performance.now();
      if (!p.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(event.clientY - p.y)) {
        p.moved = true;
        stop();
        if (stage.isConnected) stage.setPointerCapture(event.pointerId);
        if (!live.current.size.carousel && p.index >= 0) {
          s.drag = p.index;
          s.grab = event.clientX - stage.getBoundingClientRect().left - (s.x[p.index] ?? 0);
        }
      }
      if (p.moved) {
        const v = (event.clientX - p.lastX) / Math.max(1, now - p.lastT);
        p.v = p.v * 0.6 + v * 0.4;
        p.lastX = event.clientX;
        p.lastT = now;
        if (s.drag >= 0) {
          const x = event.clientX - stage.getBoundingClientRect().left - s.grab;
          s.vx[s.drag] = p.v * 1000;
          s.x[s.drag] = x;
          s.free = now + 900;
          kick();
        } else if (live.current.size.carousel) {
          p.swipe = dx;
          const xs = targets(live.current.size.h, live.current.size.width, true, live.current.active ?? live.current.carouselIndex);
          for (let i = 0; i < live.current.count; i++) s.tx[i] = (xs[i] ?? 0) + dx;
          kick();
        }
      }
      return;
    }
    if (event.pointerType !== "mouse" || live.current.size.carousel || live.current.openIndex !== null) return;
    const hit = nearest(event.clientX, event.clientY);
    const current = live.current.active;
    if (current !== null && hit !== current) {
      const box = stage?.getBoundingClientRect();
      const keep = box ? Math.abs(event.clientX - box.left - (s.x[current] ?? 0)) < footprint(live.current.size.h, 0) / 2 + 14 : false;
      if (keep && (hit === null || Math.abs(event.clientY - (box?.top ?? 0)) < live.current.size.h + 40)) return;
    }
    if (hit !== null) {
      stop();
      choose(hit);
    }
  };

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    const hit = nearest(event.clientX, event.clientY);
    const now = performance.now();
    pendingOpen.current = -1;
    pointer.current = { id: event.pointerId, index: hit ?? -1, x: event.clientX, y: event.clientY, t: now, moved: false, kind: event.pointerType, swipe: 0, lastX: event.clientX, lastT: now, v: 0 };
  };

  const finishPointer = (event: React.PointerEvent, cancelled: boolean) => {
    const p = pointer.current;
    if (p.id !== event.pointerId) return;
    const s = sim.current;
    const stage = stageRef.current;
    if (stage?.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    pointer.current = { ...p, id: -1 };
    if (s.drag >= 0) {
      s.drag = -1;
      s.free = performance.now() + 700;
      kick();
      return;
    }
    if (p.moved && live.current.size.carousel) {
      const dx = event.clientX - p.x;
      const current = live.current.active ?? live.current.carouselIndex;
      const stepDir = Math.abs(dx) > 40 || Math.abs(p.v) > 0.45 ? (dx < 0 ? 1 : -1) : 0;
      pointer.current.swipe = 0;
      choose(clamp(current + stepDir, 0, live.current.count - 1));
      for (let i = 0; i < live.current.count; i++) impulse(i, clamp(-p.v * 22, -30, 30));
      return;
    }
    if (cancelled || p.moved || p.index < 0) return;
    stop();
    const touch = p.kind !== "mouse";
    if (touch && live.current.active !== p.index) choose(p.index);
    else pendingOpen.current = p.index;
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    stop();
    const from = active ?? focusIndex;
    const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : clamp(from + (event.key === "ArrowRight" ? 1 : -1), 0, count - 1);
    setFocusIndex(next);
    choose(next);
    slots.current[next]?.focus({ preventScroll: true });
  };

  const current = active === null ? null : items[active];
  const h = size.h;
  const boxW = h * ASPECT;
  const railY = Math.round(h * 0.07) + 10;
  const railR = Math.max(3, Math.round((RAIL_R / VB_H) * h * 10) / 10);

  return (
    <section
      {...rest}
      data-slot="profumo-rail-hero"
      data-mode={size.carousel ? "carousel" : "rail"}
      data-active={active ?? ""}
      aria-roledescription={roleDescription}
      className={`relative isolate w-full overflow-hidden bg-surface text-ink ${className ?? ""}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(120% 70% at 18% 0%, rgb(var(--c-ink) / 0.06), transparent 62%), linear-gradient(to bottom, transparent 55%, rgb(var(--c-ink) / 0.04))",
        }}
      />
      {(eyebrow || heading) && (
        <header className="relative z-10 flex flex-col items-center gap-2 px-6 pt-8 text-center">
          {eyebrow && <p className="eyebrow text-brass">{eyebrow}</p>}
          {heading && <h2 className="text-balance font-display text-[1.7rem] font-medium leading-tight tracking-tight text-ink sm:text-4xl">{heading}</h2>}
        </header>
      )}

      <div
        ref={stageRef}
        data-stage
        role="group"
        aria-label={heading ?? "Rastrelliera dei profumi"}
        className="relative mt-4 w-full touch-pan-y select-none"
        style={{ height: Math.round(railY + h * 1.02 + 12), overflowX: "clip" }}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        onPointerUp={(event) => finishPointer(event, false)}
        onPointerCancel={(event) => finishPointer(event, true)}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse" && pointer.current.id < 0 && !size.carousel && !document.activeElement?.matches("[data-profumo]:focus-visible")) choose(null);
        }}
        onKeyDown={onKeyDown}
      >
        <div aria-hidden="true" data-rail className="pointer-events-none absolute inset-x-0 z-0" style={{ top: railY - railR, height: railR * 2 }}>
          <div className="absolute inset-x-0 h-3 rounded-full bg-ink/10 blur-[5px]" style={{ top: railR * 2 + 1 }} />
          <div
            className="absolute inset-0 rounded-full"
            style={{ background: RAIL_METAL, boxShadow: "0 1px 0 rgb(var(--c-ink) / 0.18)" }}
          />
          <div
            className="absolute inset-0 rounded-full opacity-40 mix-blend-overlay"
            style={{ background: "repeating-linear-gradient(90deg, transparent 0 2px, rgb(255 255 255 / 0.4) 2px 3px, transparent 3px 7px)" }}
          />
          {[0, 1].map((side) => (
            <div
              key={side}
              className="absolute top-1/2 h-7 w-4 -translate-y-1/2 rounded-[3px]"
              style={{ [side ? "right" : "left"]: 6, background: BRACKET_METAL, boxShadow: "0 3px 6px rgb(var(--c-ink) / 0.18)" }}
            >
              <span className="absolute left-1/2 top-1 size-1 -translate-x-1/2 rounded-full bg-ink/35" />
              <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-ink/35" />
            </div>
          ))}
        </div>

        {items.map((item, i) => {
          const turned = active === i;
          const mask = `url("${item.image}")`;
          return (
            <button
              key={item.id}
              ref={(node) => {
                slots.current[i] = node;
              }}
              type="button"
              data-profumo={i}
              data-front={turned || undefined}
              tabIndex={i === (active ?? focusIndex) ? 0 : -1}
              aria-label={item.tag ? `${item.name}, ${item.tag}` : item.name}
              aria-describedby={`${uid}-caption`}
              aria-pressed={turned}
              className="absolute left-0 cursor-pointer rounded-xl outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass"
              style={{
                top: railY - (HOOK_TOP / VB_H) * h,
                width: boxW,
                height: h,
                zIndex: turned ? 30 : 10 + i,
                visibility: lifted === i ? "hidden" : undefined,
                transform: `translate3d(${((sim.current.x[i] ?? 0) - boxW / 2).toFixed(2)}px,0,0)`,
              }}
              onFocus={() => {
                setFocusIndex(i);
                if (pointer.current.id < 0) {
                  stop();
                  choose(i);
                }
              }}
              onClick={(event) => {
                const pending = pendingOpen.current;
                pendingOpen.current = -1;
                if (event.detail === 0 || pending === i) open(i);
              }}
            >
              <span
                ref={(node) => {
                  swings.current[i] = node;
                }}
                className="absolute inset-0"
                style={{ transformOrigin: `50% ${(HOOK_TOP / VB_H) * 100}%` }}
              >
                <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ filter: `blur(${Math.max(3, h * 0.022).toFixed(1)}px)` }}>
                  <span
                    ref={(node) => {
                      shadows.current[i] = node;
                    }}
                    className="absolute inset-0 block bg-black opacity-[0.16] dark:opacity-60"
                    style={{ WebkitMask: `${mask} top center / contain no-repeat`, mask: `${mask} top center / contain no-repeat` }}
                  />
                </span>
                <span
                  ref={(node) => {
                    turns.current[i] = node;
                  }}
                  data-turn
                  className="absolute inset-0 rounded-lg [transform-style:preserve-3d]"
                  style={{ transform: `perspective(${PERSPECTIVE}px) rotateY(${REST}deg)` }}
                >
                  {(["front", "back"] as const).map((side) => {
                    const back = side === "back";
                    const src = back ? (item.backImage ?? item.image) : item.image;
                    return (
                      <span key={side} data-face={side} className="absolute inset-0 [backface-visibility:hidden]" style={{ transform: back ? "rotateY(180deg)" : undefined }}>
                        <span
                          ref={
                            side === "front"
                              ? (node) => {
                                  drapes.current[i] = node;
                                }
                              : undefined
                          }
                          data-drape
                          className="absolute inset-0 origin-top [transform:skewX(var(--drape,0deg))]"
                          style={back ? { transform: "skewX(calc(var(--drape, 0deg) * -1))" } : undefined}
                        >
                          <Photo src={src} alt="" flip={back && !item.backImage} />
                          <span
                            ref={
                              side === "front"
                                ? (node) => {
                                    shades.current[i] = node;
                                  }
                                : undefined
                            }
                            className="pointer-events-none absolute inset-0 bg-black"
                            style={{ opacity: "var(--shade, 0.2)", WebkitMask: `${mask} top center / contain no-repeat`, mask: `${mask} top center / contain no-repeat` }}
                          />
                        </span>
                      </span>
                    );
                  })}
                </span>
                {item.tag && (
                  <span
                    ref={(node) => {
                      tags.current[i] = node;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 origin-top"
                    style={{ top: (32 / VB_H) * h, transform: "rotate(-12deg)" }}
                  >
                    <span className="block h-[14px] w-px translate-x-[3px] bg-ink/35" />
                    <span
                      className="relative block whitespace-nowrap rounded-[3px] border border-ink/10 bg-raised px-1.5 pb-1 pt-2 text-[9px] font-semibold leading-none tracking-wide text-ink"
                      style={{ transform: "translateX(calc(-50% + 3px))", boxShadow: "0 2px 6px rgb(var(--c-ink) / 0.18)" }}
                    >
                      <span className="absolute left-1/2 top-[3px] size-[3px] -translate-x-1/2 rounded-full bg-ink/30" />
                      {item.tag}
                    </span>
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {size.carousel && count > 1 && (
        <div className="relative z-10 -my-1 mt-0 flex justify-center" role="group" aria-label={labels.show}>
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-label={`${labels.show} ${item.name}`}
              aria-current={carouselIndex === i}
              onClick={() => {
                stop();
                choose(i);
              }}
              /* Area di tocco 28×28 attorno al puntino: resta identico alla vista, comodo col pollice. */
              className="flex h-7 w-7 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                  carouselIndex === i ? "w-6 bg-ink" : "w-1.5 bg-ink/25"
                }`}
              />
            </button>
          ))}
        </div>
      )}

      <div className="relative z-10 flex flex-col items-center gap-3 px-6 pb-7 pt-4 text-center">
        <div id={`${uid}-caption`} aria-live="polite" className="min-h-[4.5rem] max-w-2xl">
          <p key={current?.id ?? "caption"} className="animate-fade-in text-sm font-medium text-ink [animation-duration:300ms] motion-reduce:animate-none">
            {current ? current.name : caption}
          </p>
          {current?.description && (
            <p key={`${current.id}-d`} className="mx-auto mt-1 line-clamp-2 max-w-[54ch] animate-fade-in text-[13px] leading-relaxed text-muted [animation-duration:300ms] motion-reduce:animate-none">
              {current.description}
            </p>
          )}
        </div>
        {action}
      </div>

      {openIndex !== null && items[openIndex] && (
        <Detail
          uid={uid}
          item={items[openIndex]}
          index={openIndex}
          total={count}
          labels={labels}
          detailLinkLabel={detailLinkLabel}
          reduced={reduced}
          source={() => turns.current[openIndex]?.getBoundingClientRect() ?? null}
          onLift={(lift) => setLifted(lift ? openIndex : null)}
          onClose={() => {
            const index = openIndex;
            returnFocus.current = index;
            close();
            impulse(index, (index % 2 ? 1 : -1) * 44);
          }}
        />
      )}
    </section>
  );
}

function Detail({
  uid,
  item,
  index,
  total,
  labels,
  detailLinkLabel,
  reduced,
  source,
  onLift,
  onClose,
}: {
  uid: string;
  item: ProfumoRailItem;
  index: number;
  total: number;
  labels: ProfumoRailLabels;
  detailLinkLabel: string;
  reduced: boolean;
  source: () => DOMRect | null;
  onLift: (lifted: boolean) => void;
  onClose: () => void;
}) {
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const figureRef = React.useRef<HTMLDivElement | null>(null);
  const spinRef = React.useRef<HTMLDivElement | null>(null);
  const closeRef = React.useRef<HTMLButtonElement | null>(null);
  const [side, setSide] = React.useState<"front" | "back">("front");
  const [shown, setShown] = React.useState(false);
  const angle = React.useRef({ value: 0, target: 0, velocity: 0, raf: 0, last: 0, dragging: false, startX: 0, startAngle: 0 });
  const closing = React.useRef(false);
  const titleId = `${uid}-detail-title`;
  const latest = React.useRef({ source, onLift, onClose });
  latest.current = { source, onLift, onClose };

  const spin = React.useCallback(() => {
    const a = angle.current;
    const node = spinRef.current;
    const loop = (now: number) => {
      const dt = a.last ? Math.min(0.034, (now - a.last) / 1000) : 1 / 60;
      a.last = now;
      const accel = -90 * (a.value - a.target) - 2 * Math.sqrt(90) * 0.82 * a.velocity;
      a.velocity += accel * dt;
      a.value += a.velocity * dt;
      if (node) node.style.transform = `rotateY(${a.value.toFixed(2)}deg)`;
      if (Math.abs(a.value - a.target) < 0.05 && Math.abs(a.velocity) < 0.05) {
        a.value = a.target;
        if (node) node.style.transform = `rotateY(${a.value}deg)`;
        a.raf = 0;
        a.last = 0;
        return;
      }
      a.raf = requestAnimationFrame(loop);
    };
    if (reduced) {
      a.value = a.target;
      if (node) node.style.transform = `rotateY(${a.value}deg)`;
      return;
    }
    if (!a.raf) a.raf = requestAnimationFrame(loop);
  }, [reduced]);

  const turnTo = React.useCallback(
    (next: "front" | "back") => {
      const a = angle.current;
      const base = Math.round(a.value / 360) * 360;
      a.target = base + (next === "back" ? 180 : 0);
      if (Math.abs(a.target - a.value) > 180) a.target -= 360 * Math.sign(a.target - a.value);
      setSide(next);
      spin();
    },
    [spin],
  );

  React.useLayoutEffect(() => {
    const figure = figureRef.current;
    const from = latest.current.source();
    closeRef.current?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let animation: Animation | null = null;
    if (figure && from && !reduced && from.width > 0) {
      const to = figure.getBoundingClientRect();
      const scale = from.height / to.height;
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top - to.top;
      const lift = Math.min(90, Math.abs(dy) * 0.25 + 30);
      latest.current.onLift(true);
      animation = figure.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
          { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - lift}px) scale(${(((scale + 1) / 2) * 1.03).toFixed(4)}) rotate(${dx > 0 ? -2.5 : 2.5}deg)`, offset: 0.5 },
          { transform: "none" },
        ],
        { duration: 680, easing: "cubic-bezier(.22,.85,.3,1)" },
      );
    }
    const raf = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(raf);
      animation?.cancel();
      document.body.style.overflow = overflow;
      cancelAnimationFrame(angle.current.raf);
      latest.current.onLift(false);
    };
  }, [reduced]);

  const dismiss = React.useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setShown(false);
    const figure = figureRef.current;
    const to = latest.current.source();
    if (!figure || !to || reduced || to.width === 0) {
      latest.current.onClose();
      return;
    }
    const from = figure.getBoundingClientRect();
    const scale = to.height / from.height;
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top - from.top;
    const animation = figure.animate(
      [
        { transform: "none" },
        { transform: `translate(${dx * 0.6}px, ${dy * 0.6 - 30}px) scale(${(((scale + 1) / 2)).toFixed(4)})`, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale.toFixed(4)})` },
      ],
      { duration: 560, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" },
    );
    animation.onfinish = () => latest.current.onClose();
  }, [reduced]);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog || dialog.contains(event.target as Node)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") turnTo(side === "front" ? "back" : "front");
      else if (event.key === "Tab") {
        const first = dialog.querySelector<HTMLElement>("a[href], button:not([disabled])");
        if (first) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dismiss, turnTo, side]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dismiss();
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      turnTo(side === "front" ? "back" : "front");
      return;
    }
    if (event.key !== "Tab") return;
    const controls = [...(dialogRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? [])];
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const stage = (
    <div ref={figureRef} className="relative mx-auto aspect-[200/310] h-[min(44vh,560px)] max-h-full origin-top sm:h-[min(62vh,560px)]">
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[-40vh] h-[40vh] w-[2px] -translate-x-1/2 rounded-full"
        style={{ background: CORD_METAL, top: `calc(-40vh + ${(HOOK_TOP / VB_H) * 100}%)` }}
      />
      <div
        className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
        style={{ perspective: "1400px" }}
        onPointerDown={(event) => {
          const a = angle.current;
          a.dragging = true;
          a.startX = event.clientX;
          a.startAngle = a.value;
          cancelAnimationFrame(a.raf);
          a.raf = 0;
          a.last = 0;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const a = angle.current;
          if (!a.dragging) return;
          a.value = clamp(a.startAngle + (event.clientX - a.startX) * 0.45, a.startAngle - 220, a.startAngle + 220);
          if (spinRef.current) spinRef.current.style.transform = `rotateY(${a.value.toFixed(2)}deg)`;
        }}
        onPointerUp={() => {
          const a = angle.current;
          if (!a.dragging) return;
          a.dragging = false;
          const facing = ((a.value % 360) + 360) % 360;
          turnTo(facing > 90 && facing < 270 ? "back" : "front");
        }}
        onPointerCancel={() => {
          angle.current.dragging = false;
          turnTo(side);
        }}
      >
        <div ref={spinRef} className="absolute inset-0 [transform-style:preserve-3d]">
          {(["front", "back"] as const).map((face) => {
            const back = face === "back";
            const src = back ? (item.backImage ?? item.image) : item.image;
            return (
              <div key={face} className="absolute inset-0 [backface-visibility:hidden]" style={{ transform: back ? "rotateY(180deg)" : undefined }}>
                <Photo src={src} alt={face === "front" ? item.name : ""} flip={back && !item.backImage} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-slot="profumo-rail-detail"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 text-ink sm:p-6"
      onKeyDown={onKeyDown}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-paper/[0.97] transition-opacity duration-300 motion-reduce:transition-none ${shown ? "opacity-100" : "opacity-0"}`}
        onClick={dismiss}
      />
      <button
        ref={closeRef}
        type="button"
        onClick={dismiss}
        className={`absolute right-5 top-5 z-10 inline-flex items-center gap-2 rounded-full border border-line bg-raised/90 px-3.5 py-2 text-xs font-medium tracking-wide text-ink shadow-soft outline-none transition-[opacity,color] duration-300 hover:border-ink/30 focus-visible:ring-2 focus-visible:ring-brass motion-reduce:transition-none ${
          shown ? "opacity-100" : "opacity-0"
        }`}
      >
        {labels.close}
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M3 3l10 10M13 3L3 13" />
        </svg>
      </button>
      <div className="relative grid grid-cols-1 w-full max-w-5xl items-center gap-4 pt-4 sm:gap-10 sm:pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        {stage}
        <div
          className={`flex flex-col gap-4 text-center transition-[opacity,transform] delay-150 duration-500 motion-reduce:transition-none md:text-left ${
            shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted tabular-nums">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </p>
          <h3 id={titleId} className="font-display text-3xl font-medium leading-tight tracking-tight text-ink sm:text-4xl">
            {item.name}
          </h3>
          {item.description && <p className="text-[15px] leading-relaxed text-muted">{item.description}</p>}
          {item.details && item.details.length > 0 && (
            <ul className="flex flex-wrap justify-center gap-2 md:justify-start">
              {item.details.map((detail) => (
                <li key={detail} className="rounded-full border border-line bg-raised px-3 py-1 text-xs text-muted">
                  {detail}
                </li>
              ))}
            </ul>
          )}
          <div role="group" aria-label={`${labels.front} / ${labels.back}`} className="mt-2 inline-flex justify-center gap-6 md:justify-start">
            {(["front", "back"] as const).map((face) => (
              <button
                key={face}
                type="button"
                aria-pressed={side === face}
                onClick={() => turnTo(face)}
                className={`relative rounded-sm pb-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                  side === face ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {face === "front" ? labels.front : labels.back}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-px origin-left bg-ink transition-transform duration-300 motion-reduce:transition-none ${
                    side === face ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            ))}
          </div>
          {item.href && (
            <a href={item.href} className="btn-primary mt-1 self-center md:self-start">
              {detailLinkLabel}
              <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default ProfumoRailHero;
