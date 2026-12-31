import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * Receipt Printer — adattamento per Sillage.
 *
 * Base: "Receipt Printer" di @emiralbayrak038
 * (https://21st.dev/@emiralbayrak038/components/receipt-printer).
 * Motore di stampa, fisica della carta, strappo e trascinamento restano quelli
 * originali; aggiunti etichette localizzabili, importi via Intl per lingua,
 * totale animato senza useTransform, extra modificabile a carta stampata e
 * nomi delle voci che vanno a capo (leggibili anche in RTL).
 */

/* -------------------------------------------------------------------------- */
/*  Tipi                                                                      */
/* -------------------------------------------------------------------------- */

export interface ReceiptItem {
  name: string;
  quantity?: number;
  /** Prezzo di una unità. */
  price: number;
}

/** Etichette dello scontrino: ogni stringa può essere localizzata dal chiamante. */
export interface ReceiptLabels {
  total: string;
  subtotal: string;
  /** `{pct}` = aliquota in percentuale, es. "IVA {pct}%". */
  tax: string;
  /** `{pct}` = percentuale scelta, es. "Extra {pct}%". */
  tip: string;
  /** Etichetta accessibile del gruppo di scelte extra. */
  tipGroup: string;
  tipNone: string;
  /** `{n}` = numero dell'ordine, es. "Ordine {n}". */
  order: string;
  /** `{store}` = nome del negozio. */
  receiptAria: string;
  actionIdle: string;
  actionPrinting: string;
  actionPrinted: string;
  actionTorn: string;
  actionLeaving: string;
  statusIdle: string;
  statusPrinting: string;
  statusPrinted: string;
  statusTorn: string;
  statusLeaving: string;
}

export interface ReceiptPrinterProps {
  store?: string;
  address?: string;
  /** Stampata così com'è. */
  date?: string;
  orderNumber?: string;
  /** A destra del numero d'ordine. */
  table?: string;
  /** Ultima riga, sotto il codice a barre. */
  message?: string;
  items?: ReceiptItem[];
  /** 0.08 è l'8%. Con 0 la riga dell'imposta non compare. */
  taxRate?: number;
  /** Scelte extra, 0.15 è il 15%. */
  tips?: number[];
  defaultTip?: number;
  currency?: string;
  /** Codice BCP 47 per importi e decimali (default `en-US`). */
  locale?: string;
  /** Etichette localizzate: quelle assenti restano in inglese. */
  labels?: Partial<ReceiptLabels>;
  /** Stampa una volta sola appena il rullo entra nello schermo. */
  autoPrint?: boolean;
  onPrint?: (total: number) => void;
  onTear?: () => void;
  className?: string;
}

const DEFAULT_ITEMS: ReceiptItem[] = [
  { name: 'Flat white', quantity: 2, price: 4.5 },
  { name: 'Fig & ricotta toast', price: 11 },
  { name: 'Soft eggs, rye', price: 9.5 },
  { name: 'Almond croissant', price: 4.75 },
];

const DEFAULT_LABELS: ReceiptLabels = {
  total: 'Total',
  subtotal: 'Subtotal',
  tax: 'Tax {pct}%',
  tip: 'Tip {pct}%',
  tipGroup: 'Tip',
  tipNone: 'None',
  order: 'Order {n}',
  receiptAria: 'Receipt from {store}',
  actionIdle: 'Print receipt',
  actionPrinting: 'Printing',
  actionPrinted: 'Tear off',
  actionTorn: 'New receipt',
  actionLeaving: 'New receipt',
  statusIdle: 'Ready',
  statusPrinting: 'Printing',
  statusPrinted: 'Pull to tear',
  statusTorn: 'Thank you',
  statusLeaving: 'Ready',
};

type Phase = 'idle' | 'printing' | 'printed' | 'torn' | 'leaving';

const TEAR = 74; // px di tirata prima che la carta ceda
const HOLD = 0.24; // quanto segue finché il taglierino tiene
const REST = { y: 30, r: -2.2 };
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));

const TEETH_DOWN = 'conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg)';
const TEETH_UP = 'conic-gradient(from 135deg at top,#0000,#000 1deg 89deg,#0000 90deg)';

/** Il motore: una riga, un respiro, la riga dopo. Respiro più lungo dove cambia l'impaginazione. */
const LINES = 21;
const feed = (() => {
  const at = [0];
  const times = [0];
  const weight = Array.from(
    { length: LINES },
    (_, i) => 1 + ((i * 7) % 5) * 0.13 + (i === 4 || i === 11 || i === 16 ? 0.9 : 0),
  );
  const sum = weight.reduce((a, b) => a + b, 0);
  let t = 0;
  weight.forEach((w, i) => {
    at.push((i + 1) / LINES, (i + 1) / LINES);
    times.push((t + Math.min(0.62, w * 0.6)) / sum, i === LINES - 1 ? 1 : (t + w) / sum);
    t += w;
  });
  return { at, times };
})();

/* -------------------------------------------------------------------------- */
/*  Componente                                                                */
/* -------------------------------------------------------------------------- */

export function ReceiptPrinter({
  store = 'Corner & Fig',
  address = '18 Alder Street',
  date = 'Sat 14 Mar 2026, 10:42',
  orderNumber = '0417',
  table = 'Table 6',
  message = 'Come back hungry',
  items = DEFAULT_ITEMS,
  taxRate = 0.08,
  tips = [0, 0.1, 0.15, 0.2],
  defaultTip = 0.15,
  currency = 'USD',
  locale = 'en-US',
  labels,
  autoPrint = true,
  onPrint,
  onTear,
  className,
}: ReceiptPrinterProps) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { once: true, amount: 0.35 });
  const [phase, setPhase] = useState<Phase>('idle');
  const now = useRef<Phase>('idle');
  const [tip, setTip] = useState(defaultTip);
  const L = useMemo<ReceiptLabels>(() => ({ ...DEFAULT_LABELS, ...labels }), [labels]);
  const go = (p: Phase) => {
    now.current = p;
    setPhase(p);
  };

  const money = useMemo(
    () => new Intl.NumberFormat(locale, { style: 'currency', currency }),
    [locale, currency],
  );
  const plain = useMemo(
    () => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    [locale],
  );
  const moneyText = (v: number) => money.format(v);
  const plainText = (v: number) => plain.format(v);
  const seed = [...orderNumber].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7); // ogni numero d'ordine ha le sue barre
  const subtotal = Math.round(items.reduce((s, i) => s + i.price * (i.quantity ?? 1), 0) * 100) / 100;
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  const tipValue = Math.round(subtotal * tip * 100) / 100;
  const total = Math.round((subtotal + tax + tipValue) * 100) / 100;

  // Il totale grande conta fino al nuovo valore; il numero resta grezzo, il formato segue il locale.
  const amount = useMotionValue(total);
  const [displayTotal, setDisplayTotal] = useState(total);
  useEffect(() => {
    if (reduce) {
      amount.set(total);
      setDisplayTotal(total);
      return;
    }
    const controls = animate(amount, total, {
      duration: 0.35,
      ease: EASE_OUT,
      onUpdate: (v) => setDisplayTotal(v),
      onComplete: () => setDisplayTotal(total),
    });
    return () => controls.stop();
  }, [total, amount, reduce]);

  /* ---- Carta ---- */
  const fed = useMotionValue(0); // 0 dentro la stampante, 1 tutta fuori
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const r = useMotionValue(0);
  const fade = useMotionValue(1);
  const grip = useMotionValue(0); // 1 finché i denti tengono, 0 quando la mano l'ha presa
  const paper = useTransform(
    [fed, x, y, r],
    ([f, dx, dy, deg]: number[]) =>
      `translate(${dx.toFixed(2)}px, calc(${((f - 1) * 100).toFixed(2)}% + ${dy.toFixed(2)}px)) rotate(${deg.toFixed(2)}deg)`,
  );

  const print = useCallback(() => {
    if (now.current !== 'idle') return;
    onPrint?.(total);
    if (reduce) {
      fed.set(1);
      return go('printed');
    }
    go('printing');
    animate(fed, feed.at, { duration: 2.3, times: feed.times, ease: 'linear', onComplete: () => go('printed') });
  }, [fed, onPrint, reduce, total]);

  const started = useRef(false);
  useEffect(() => {
    if (!autoPrint || !seen || started.current) return;
    const id = window.setTimeout(() => {
      started.current = true;
      print();
    }, 350);
    return () => window.clearTimeout(id);
  }, [autoPrint, seen, print]);

  const settle = (vx = 0, vy = 0) => {
    const s = reduce ? { duration: 0 } : { type: 'spring' as const, duration: 0.55, bounce: 0.24 };
    animate(y, REST.y, { ...s, velocity: vy });
    animate(x, 0, { ...s, velocity: vx });
    animate(r, REST.r, s);
  };
  const tear = () => {
    go('torn');
    if ('vibrate' in navigator) navigator.vibrate?.([8, 14, 12]);
    onTear?.();
  };
  const next = () => {
    go('leaving');
    const out = { duration: reduce ? 0.12 : 0.24, ease: [0.4, 0, 0.8, 0.6] as [number, number, number, number] };
    if (!reduce) animate(y, REST.y + 90, out);
    animate(fade, 0, {
      ...out,
      onComplete: () => {
        fed.set(0);
        x.set(0);
        y.set(0);
        r.set(0);
        fade.set(1);
        go('idle');
      },
    });
  };

  /* ---- Tirata ---- */
  const drag = useRef<{
    id: number;
    sx: number;
    sy: number;
    bx: number;
    by: number;
    dx: number;
    dy: number;
    free: boolean;
    held: number;
  } | null>(null);
  const follow = () => {
    const d = drag.current;
    if (!d) return;
    if (!d.free) {
      // Il taglierino tiene il bordo alto: la carta cede poco e s'inclina verso la mano
      const pull = d.dy < 0 ? d.dy * 0.06 : d.dy * HOLD;
      y.set(pull);
      x.set(d.dx * 0.03);
      r.set(clamp(-d.dx * 0.014 * clamp(d.dy / TEAR, 0, 1), -2.4, 2.4));
    } else {
      const g = grip.get();
      y.set(d.by + d.dy - g * d.held);
      x.set(d.bx + d.dx * (1 - g * 0.97));
      r.set(clamp(d.dx * 0.035, -9, 9) * (1 - g) + r.get() * g);
    }
  };
  useMotionValueEvent(grip, 'change', follow);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((phase !== 'printed' && phase !== 'torn') || drag.current || (e.pointerType === 'mouse' && e.button !== 0))
      return;
    e.currentTarget.setPointerCapture(e.pointerId);
    [x, y, r].forEach((m) => m.stop());
    grip.stop();
    grip.set(0);
    drag.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      bx: x.get(),
      by: phase === 'torn' ? y.get() : 0,
      dx: 0,
      dy: 0,
      free: phase === 'torn',
      held: 0,
    };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.sx;
    d.dy = e.clientY - d.sy;
    if (!d.free && d.dy > TEAR) {
      d.held = d.dy * (1 - HOLD);
      d.free = true;
      grip.set(1);
      if (reduce) grip.set(0);
      else animate(grip, 0, { type: 'spring', duration: 0.32, bounce: 0.2 });
      tear();
    }
    follow();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    grip.stop();
    if (d.free) return settle(x.getVelocity(), y.getVelocity());
    const s = { type: 'spring' as const, duration: 0.4, bounce: 0.3 };
    animate(y, 0, s);
    animate(x, 0, s);
    animate(r, 0, s);
  };

  const action = {
    idle: L.actionIdle,
    printing: L.actionPrinting,
    printed: L.actionPrinted,
    torn: L.actionTorn,
    leaving: L.actionLeaving,
  }[phase];
  const press = () => {
    if (phase === 'idle') print();
    else if (phase === 'printed') {
      tear();
      settle(0, 260);
    } else if (phase === 'torn') next();
  };
  const status = {
    idle: L.statusIdle,
    printing: L.statusPrinting,
    printed: L.statusPrinted,
    torn: L.statusTorn,
    leaving: L.statusLeaving,
  }[phase];
  const out = phase === 'printed' || phase === 'torn';
  const cut = phase === 'torn' || phase === 'leaving';
  const rule = 'my-3 border-t border-dashed border-[#2a2926]/35';
  const line = 'flex justify-between gap-4';

  return (
    <div ref={root} className={cn('relative z-10 w-full max-w-[340px] select-none pb-10', className)}>
      {/* ------------------------------ Stampante ------------------------------ */}
      <motion.div
        className="relative rounded-[30px] bg-[linear-gradient(180deg,#2f6b52,#1d4a38_46%,#143427)] p-3 pb-9 text-[#eaf5ee] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.38),inset_0_-3px_6px_rgba(0,0,0,0.4),0_30px_44px_-24px_rgba(12,44,32,0.85)] min-[412px]:p-4 min-[412px]:pb-9 dark:shadow-[inset_0_1.5px_0_rgba(255,255,255,0.3),inset_0_-3px_6px_rgba(0,0,0,0.5),0_30px_50px_-20px_#000]"
        animate={{ y: phase === 'printing' && !reduce ? [0, 0.7, 0, 0.5, 0] : 0 }}
        transition={phase === 'printing' ? { duration: 0.22, repeat: Infinity, ease: 'linear' } : { duration: 0.1 }}
      >
        <div className="flex h-[74px] items-center justify-between gap-2 rounded-[18px] bg-[#0c1712] px-3 shadow-[inset_0_2px_7px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.16)] min-[412px]:gap-3 min-[412px]:px-4">
          <div className="min-w-0">
            <p className="text-[12.5px] text-[#a9cdb8]">{L.total}</p>
            <p className="whitespace-nowrap text-[21px] font-semibold leading-8 tracking-[-0.035em] tabular-nums text-[#d6fbe4] min-[360px]:text-[25px] min-[412px]:text-[27px]">
              {moneyText(displayTotal)}
            </p>
          </div>
          <p
            role="status"
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[11.5px] text-[#a9cdb8] min-[360px]:gap-2 min-[360px]:text-[13px]"
          >
            {status}
            <span
              aria-hidden
              className={cn(
                'size-2 rounded-full transition-[background-color,box-shadow] duration-200',
                phase === 'printing'
                  ? 'animate-pulse bg-[#ffc14d] shadow-[0_0_8px_#ffc14d]'
                  : 'bg-[#53e08d] shadow-[0_0_8px_#53e08d]',
              )}
            />
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <div role="radiogroup" aria-label={L.tipGroup} className="flex flex-1 gap-1.5">
            {tips.map((t) => {
              const pct = Math.round(t * 100);
              return (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={tip === t}
                  aria-label={t ? `${pct}% ${L.tipGroup}` : L.tipNone}
                  disabled={phase === 'printing' || phase === 'leaving'}
                  onClick={() => setTip(t)}
                  className={cn(
                    'h-11 flex-1 rounded-[12px] text-[13.5px] font-semibold tabular-nums outline-none transition-[background-color,color,transform,box-shadow,opacity] duration-100 focus-visible:ring-2 focus-visible:ring-white enabled:active:translate-y-[2px]',
                    tip === t
                      ? 'translate-y-[1.5px] bg-[#0f2a1f] text-[#d6fbe4] shadow-[inset_0_2px_4px_rgba(0,0,0,0.6),0_1px_0_rgba(255,255,255,0.14)] [text-shadow:0_0_10px_rgba(110,240,165,0.55)]'
                      : 'bg-[#3b7a60] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2.5px_0_#0e271c] enabled:active:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0.5px_0_#0e271c]',
                    // Mentre la carta è fuori la scelta resta leggibile e solo le altre si ritirano;
                    // a carta stampata si può ancora cambiare extra e il totale si ricalcola.
                    phase !== 'idle' && tip !== t && 'opacity-55',
                  )}
                >
                  {t ? `${pct}%` : L.tipNone}
                </button>
              );
            })}
          </div>
        </div>
        <button
          type="button"
          onClick={press}
          aria-disabled={phase === 'printing' || phase === 'leaving'}
          className={cn(
            'relative mt-3 h-[50px] w-full overflow-hidden rounded-[15px] bg-[linear-gradient(180deg,#fff8e8,#efe2c4)] text-[15.5px] font-semibold tracking-[-0.015em] text-[#1d3a2d] shadow-[inset_0_1px_0_#fff,0_3px_0_#0e271c,0_10px_16px_-6px_rgba(0,0,0,0.5)] outline-none transition-[transform,box-shadow] duration-100 active:translate-y-[2px] active:shadow-[inset_0_1px_0_#fff,0_1px_0_#0e271c,0_4px_8px_-4px_rgba(0,0,0,0.5)] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1d4a38]',
            phase === 'printing' && 'cursor-default',
          )}
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={action}
              className={cn('absolute inset-0 grid place-items-center', phase === 'printing' && 'text-[#1d3a2d]/65')}
              initial={{ opacity: 0, y: reduce ? 0 : 10, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: reduce ? 0 : -10, filter: 'blur(3px)' }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
            >
              {action}
            </motion.span>
          </AnimatePresence>
        </button>

        {/* Fessura, con il moncone che resta dopo lo strappo */}
        <div
          aria-hidden
          className="absolute inset-x-6 bottom-[13px] h-[11px] rounded-full bg-[#050b08] shadow-[inset_0_2px_4px_#000,0_1px_0_rgba(255,255,255,0.22)]"
        >
          {cut && (
            <span
              className="absolute inset-x-[15px] top-[5px] h-[8px] bg-[#e9e3d4]"
              style={{ mask: `${TEETH_DOWN} 50%/9px 100%`, WebkitMask: `${TEETH_DOWN} 50%/9px 100%` }}
            />
          )}
        </div>
      </motion.div>

      {/* ------------------------------- Carta ------------------------------- */}
      <div className="relative -mt-[19px] px-[39px]" style={{ clipPath: 'inset(0 -80px -2000px -80px)' }}>
        <motion.div
          role="group"
          aria-label={fill(L.receiptAria, { store })}
          aria-hidden={!out}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          style={{ transform: paper, opacity: fade, transformOrigin: '50% 0%' }}
          className={cn(
            'will-change-transform',
            out && 'cursor-grab active:cursor-grabbing',
            phase === 'printed' ? 'touch-none' : 'touch-pan-y',
          )}
        >
          <div className="[filter:drop-shadow(0_1px_1px_rgba(40,30,10,0.2))_drop-shadow(0_16px_16px_rgba(40,30,10,0.2))]">
            {/* Finché non è strappato c'è altra carta sul rotolo */}
            {!cut && <span aria-hidden className="absolute inset-x-0 -top-12 h-[49px] bg-[#f3eee2]" />}
            <div
              className="relative bg-[linear-gradient(180deg,#f3eee2,#fffdf8_40%,#f7f3e8)] px-5 pb-8 pt-7 font-mono text-[12px] leading-[19px] text-[#2a2926]"
              style={
                cut
                  ? {
                      mask: `${TEETH_UP} top/9px 51% repeat-x,${TEETH_DOWN} bottom/9px 51% repeat-x`,
                      WebkitMask: `${TEETH_UP} top/9px 51% repeat-x,${TEETH_DOWN} bottom/9px 51% repeat-x`,
                    }
                  : {
                      mask: `${TEETH_DOWN} 50%/9px 100%`,
                      WebkitMask: `${TEETH_DOWN} 50%/9px 100%`,
                    }
              }
            >
              <p className="text-center font-sans text-[19px] font-bold leading-6 tracking-[-0.03em]">{store}</p>
              <p className="mt-0.5 text-center">{address}</p>
              <div className={rule} />
              <p className={line}>
                <span>{fill(L.order, { n: orderNumber })}</span>
                <span className="shrink-0">{table}</span>
              </p>
              <p>{date}</p>
              <div className={rule} />
              {items.map((i, idx) => {
                const q = i.quantity ?? 1;
                return (
                  <p key={`${i.name}-${idx}`} className="flex justify-between gap-3">
                    <span dir="auto" className="min-w-0 ltr:text-left rtl:text-right">
                      {q > 1 ? `${q} ` : ''}
                      {i.name}
                    </span>
                    <span className="shrink-0 tabular-nums">{plainText(i.price * q)}</span>
                  </p>
                );
              })}
              <div className={rule} />
              <p className={line}>
                <span>{L.subtotal}</span>
                <span className="shrink-0 tabular-nums">{plainText(subtotal)}</span>
              </p>
              {taxRate > 0 && (
                <p className={line}>
                  <span>{fill(L.tax, { pct: +(taxRate * 100).toFixed(2) })}</span>
                  <span className="shrink-0 tabular-nums">{plainText(tax)}</span>
                </p>
              )}
              {tip > 0 && (
                <p className={line}>
                  <span>{fill(L.tip, { pct: Math.round(tip * 100) })}</span>
                  <span className="shrink-0 tabular-nums">{plainText(tipValue)}</span>
                </p>
              )}
              <p className={cn(line, 'mt-1.5 text-[17px] font-bold leading-6')}>
                <span>{L.total}</span>
                <span className="shrink-0 tabular-nums tracking-[-0.03em]">{moneyText(total)}</span>
              </p>
              <svg viewBox="0 0 220 34" preserveAspectRatio="none" className="mt-4 h-[34px] w-full" aria-hidden>
                {Array.from({ length: 55 }, (_, i) => (
                  <rect
                    key={i}
                    x={i * 4}
                    width={[1.3, 2.6, 1.3, 3.2, 0, 2][(i * 13 + seed + ((i * i) % 7)) % 6]}
                    height={34}
                    fill="#2a2926"
                  />
                ))}
              </svg>
              <p className="mt-2 text-center">{message}</p>
            </div>
          </div>
        </motion.div>
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-[39px] top-0 h-[18px] bg-[linear-gradient(180deg,rgba(40,32,16,0.42),rgba(40,32,16,0))] transition-opacity duration-150',
            (phase === 'idle' || cut) && 'opacity-0',
          )}
        />
      </div>
    </div>
  );
}

export default ReceiptPrinter;
