import { useEffect, useRef } from 'react';
import { cn } from '../../lib/utils';

/**
 * Flow Field Background — adattamento per Sillage.
 *
 * Base: "Flow Field Background" di @jahed
 * (https://21st.dev/@jahed/components/flow-field-background).
 * Restano il campo di flusso, la repulsione del puntatore, la scia a dissolvenza
 * e il ciclo di vita dei corpuscoli. Qui la scia dissolve verso il trasparente
 * invece di riempire di nero (funziona su carta chiara e scura senza coprire i
 * gradienti del body), i colori seguono le variabili del tema, la densità scala
 * con l'area visibile, il disegno si ferma a scheda nascosta e con
 * prefers-reduced-motion resta un fotogramma fermo.
 *
 * Risparmio energetico: su touch/tablet/schermi stretti, con reduced-motion,
 * con Save-Data o con batteria scarica in scarica resta un fotogramma statico
 * (nessun rAF); su desktop il disegno procede a ~60 fotogrammi al secondo con
 * DPR 1 e i corpuscoli raggruppati per tonalità (tre soli fillStyle per
 * fotogramma), così il movimento è fluido senza far lavorare la CPU a vuoto.
 */

export interface FlowFieldBackgroundProps {
  className?: string;
  /** Colore dei corpuscoli; se omesso usa la palette del tema (ink, brass, sage). */
  color?: string;
  /** Opacità della scia per fotogramma (0–1): più bassa = scie più lunghe. */
  trailOpacity?: number;
  /** Corpuscoli su uno schermo 1440×900: il numero scala con l'area visibile. */
  particleCount?: number;
  /** Moltiplicatore di velocità. */
  speed?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  tone: number;
}

const STEP = 1000 / 60;
const FULL_AREA = 1440 * 900;
const MIN_AREA_SCALE = 0.28;
const FLOW = 0.005;
const FORCE = 0.2;
const INTERACTION_RADIUS = 150;
const REPULSION = 0.05;
const FRICTION = 0.95;
const MAX_DT = 100;
/** ~60 fps: la soglia a 15,2 ms fa disegnare ogni fotogramma a 60 Hz e uno su due a 120 Hz. */
const FRAME_MS = 1000 / 60 - 1.5;
const MAX_DPR = 1;
const BATTERY_LOW = 0.35;

/** Quota dei corpuscoli per tonalità: ink fino a 60%, brass fino a 82%, poi sage. */
const TONE_MIX = [0.6, 0.82];

/** Opacità di base dei corpuscoli, tarata per la carta chiara e per quella scura. */
const LIGHT_ALPHA = 0.4;
const DARK_ALPHA = 0.34;

const TONE_VARS = ['--c-ink', '--c-brass', '--c-sage'];
const FALLBACK_TONES = ['rgb(28, 25, 22)', 'rgb(113, 82, 40)', 'rgb(72, 96, 68)'];

const clampNum = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Le variabili del tema sono terne "R G B": il canvas vuole `rgb(...)`. */
function cssRgb(raw: string): string | null {
  const parts = raw.trim().split(/[\s,]+/).slice(0, 3).map(Number);
  if (parts.length < 3 || parts.some((n) => !Number.isFinite(n))) return null;
  return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
}

export function FlowFieldBackground({
  className,
  color,
  trailOpacity = 0.1,
  particleCount = 600,
  speed = 1,
}: FlowFieldBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    // Alias tipizzato: le funzioni dichiarate più sotto sono hoisted e TS non conserva il narrowing.
    const ctx: CanvasRenderingContext2D = context;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let tones: string[] = color ? [color] : FALLBACK_TONES;
    let baseAlpha = LIGHT_ALPHA;
    let raf = 0;
    let last = 0;
    let lastDraw = 0;
    let acc = 0;
    let running = false;
    let hasSize = false;
    let staticMode = false;
    let batteryStatic = false;
    let roRaf = 0;
    const mouse = { x: -1000, y: -1000 };

    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const touchQuery = window.matchMedia('(hover: none), (pointer: coarse), (max-width: 1023px)');

    interface BatteryLike extends EventTarget {
      charging: boolean;
      level: number;
    }

    function risparmioRichiesto(): boolean {
      if (reduceQuery.matches || touchQuery.matches || batteryStatic) return true;
      const connessione = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      return connessione?.saveData === true;
    }

    function readTones() {
      if (color) {
        tones = [color];
      } else {
        const cs = getComputedStyle(container as HTMLElement);
        tones = TONE_VARS.map((name, i) => cssRgb(cs.getPropertyValue(name)) ?? FALLBACK_TONES[i]);
      }
      baseAlpha = document.documentElement.classList.contains('dark') ? DARK_ALPHA : LIGHT_ALPHA;
    }

    function pickTone(): number {
      if (color) return 0;
      const r = Math.random();
      if (r < TONE_MIX[0]) return 0;
      return r < TONE_MIX[1] ? 1 : 2;
    }

    function makeParticle(initial: boolean): Particle {
      const life = 100 + Math.random() * 200;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        // Al primo caricamento l'età è già sparsa: niente ondata di comparsa simultanea.
        age: initial ? Math.random() * life : 0,
        life,
        size: 1.2 + Math.random() * 0.9,
        tone: pickTone(),
      };
    }

    function resetParticle(p: Particle) {
      p.x = Math.random() * width;
      p.y = Math.random() * height;
      p.vx = 0;
      p.vy = 0;
      p.age = 0;
      p.life = 100 + Math.random() * 200;
    }

    function targetCount(): number {
      const scale = clampNum((width * height) / FULL_AREA, MIN_AREA_SCALE, 1);
      return Math.max(48, Math.round(particleCount * scale));
    }

    function syncCount() {
      const n = targetCount();
      while (particles.length < n) particles.push(makeParticle(true));
      if (particles.length > n) particles.length = n;
    }

    function stepParticle(p: Particle) {
      // Campo di flusso: una sinusoide in x più una in y danno l'angolo di marcia.
      const angle = (Math.cos(p.x * FLOW) + Math.sin(p.y * FLOW)) * Math.PI;
      p.vx += Math.cos(angle) * FORCE * speed;
      p.vy += Math.sin(angle) * FORCE * speed;

      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < INTERACTION_RADIUS * INTERACTION_RADIUS) {
        const dist = Math.sqrt(d2);
        const force = ((INTERACTION_RADIUS - dist) / INTERACTION_RADIUS) * REPULSION;
        p.vx -= dx * force;
        p.vy -= dy * force;
      }

      p.x += p.vx;
      p.y += p.vy;
      p.vx *= FRICTION;
      p.vy *= FRICTION;

      p.age += 1;
      if (p.age > p.life) resetParticle(p);

      if (p.x < 0) p.x = width;
      else if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      else if (p.y > height) p.y = 0;
    }

    function drawParticles() {
      // Un fillStyle per tonalità invece di uno per corpuscolo: meno stato cambiato a ogni fotogramma.
      for (let ti = 0; ti < tones.length; ti++) {
        ctx.fillStyle = tones[ti] ?? tones[0];
        for (const p of particles) {
          if (p.tone !== ti) continue;
          // Entra, resta, esce: l'alpha segue un triangolo sull'età.
          const envelope = 1 - Math.abs(p.age / p.life - 0.5) * 2;
          if (envelope <= 0) continue;
          ctx.globalAlpha = envelope * baseAlpha;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }
      ctx.globalAlpha = 1;
    }

    function render(dt: number) {
      // La dissolvenza è espressa per millisecondo: stessa lunghezza di scia a 60 e 120 Hz.
      const fade = 1 - Math.pow(1 - clampNum(trailOpacity, 0.02, 1), Math.max(dt, 1) / STEP);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0,0,0,${fade.toFixed(4)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';
      drawParticles();
    }

    /** Fotogramma fermo per prefers-reduced-motion: puntini sparsi, nessuna scia. */
    function drawStatic() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        const envelope = 1 - Math.abs(p.age / p.life - 0.5) * 2;
        ctx.globalAlpha = baseAlpha * (0.5 + 0.5 * envelope);
        ctx.fillStyle = tones[p.tone] ?? tones[0];
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }

    function frame(now: number) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(now - last, MAX_DT) : STEP;
      last = now;
      acc += dt;
      let steps = 0;
      while (acc >= STEP && steps < 4) {
        for (const p of particles) stepParticle(p);
        acc -= STEP;
        steps++;
      }
      if (steps === 4) acc = 0;
      // Il disegno procede a ~60 fps (a 120 Hz un fotogramma ogni due).
      if (!lastDraw) lastDraw = now - FRAME_MS;
      const dtDraw = now - lastDraw;
      if (dtDraw < FRAME_MS) return;
      lastDraw = now;
      render(Math.min(dtDraw, MAX_DT));
    }

    function start() {
      if (running || staticMode || document.hidden || !hasSize) return;
      running = true;
      last = 0;
      lastDraw = 0;
      acc = 0;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function resize() {
      const cw = container!.clientWidth;
      const ch = container!.clientHeight;
      // Contenitore nascosto (display:none): si ferma il ciclo invece di disegnare a vuoto.
      if (cw <= 0 || ch <= 0) {
        hasSize = false;
        stop();
        return;
      }
      hasSize = true;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const pw = Math.round(cw * dpr);
      const ph = Math.round(ch * dpr);
      if (cw === width && ch === height && canvas!.width === pw && canvas!.height === ph) {
        // Stesse dimensioni ma ciclo fermo (contenitore tornato visibile): si riparte.
        if (!staticMode) start();
        return;
      }

      const oldW = width;
      const oldH = height;
      width = cw;
      height = ch;
      canvas!.width = pw;
      canvas!.height = ph;
      canvas!.style.width = `${cw}px`;
      canvas!.style.height = `${ch}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, cw, ch);

      if (oldW > 0 && oldH > 0) {
        // Ridimensionamento (es. barra URL mobile): si spostano i corpuscoli, non si azzerano.
        const rx = cw / oldW;
        const ry = ch / oldH;
        for (const p of particles) {
          p.x *= rx;
          p.y *= ry;
        }
        syncCount();
      } else {
        particles = Array.from({ length: targetCount() }, () => makeParticle(true));
      }

      readTones();
      if (staticMode) drawStatic();
      else if (!running) start();
    }

    /** Passa da animazione a fotogramma fermo (o viceversa) senza ricreare il canvas. */
    function applicaModalita() {
      const richiesto = risparmioRichiesto();
      if (richiesto === staticMode) return;
      staticMode = richiesto;
      if (staticMode) {
        stop();
        drawStatic();
      } else {
        ctx.clearRect(0, 0, width, height);
        last = 0;
        acc = 0;
        start();
      }
    }

    const ro = new ResizeObserver(() => {
      if (roRaf) return;
      roRaf = requestAnimationFrame(() => {
        roRaf = 0;
        resize();
      });
    });

    const themeObserver = new MutationObserver(() => {
      const before = `${baseAlpha}|${tones.join('|')}`;
      readTones();
      if (`${baseAlpha}|${tones.join('|')}` === before) return;
      ctx.clearRect(0, 0, width, height);
      if (staticMode) drawStatic();
    });

    const onMediaChange = () => applicaModalita();
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (!staticMode) start();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (staticMode || (e.pointerType && e.pointerType !== 'mouse')) return;
      const rect = canvas!.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const onPointerLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    // Batteria: se il portatile è scollegato e sotto il 35% si ferma sul fotogramma statico.
    let battery: BatteryLike | null = null;
    let smontato = false;
    const aggiornaBatteria = () => {
      if (!battery) return;
      const prossimo = !battery.charging && battery.level <= BATTERY_LOW;
      if (prossimo === batteryStatic) return;
      batteryStatic = prossimo;
      applicaModalita();
    };
    interface NavigatorBattery extends Navigator {
      getBattery?: () => Promise<BatteryLike>;
    }
    const navBattery = navigator as NavigatorBattery;
    if (typeof navBattery.getBattery === 'function') {
      navBattery
        .getBattery()
        .then((b) => {
          if (smontato) return;
          battery = b;
          b.addEventListener('chargingchange', aggiornaBatteria);
          b.addEventListener('levelchange', aggiornaBatteria);
          aggiornaBatteria();
        })
        .catch(() => undefined);
    }

    readTones();
    staticMode = risparmioRichiesto();
    resize();
    if (staticMode) drawStatic();
    else start();

    ro.observe(container);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    reduceQuery.addEventListener('change', onMediaChange);
    touchQuery.addEventListener('change', onMediaChange);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    return () => {
      smontato = true;
      stop();
      if (roRaf) cancelAnimationFrame(roRaf);
      ro.disconnect();
      themeObserver.disconnect();
      reduceQuery.removeEventListener('change', onMediaChange);
      touchQuery.removeEventListener('change', onMediaChange);
      battery?.removeEventListener('chargingchange', aggiornaBatteria);
      battery?.removeEventListener('levelchange', aggiornaBatteria);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerLeave);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [color, trailOpacity, particleCount, speed]);

  return (
    <div ref={containerRef} className={cn('relative h-full w-full overflow-hidden', className)}>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

export default FlowFieldBackground;
