import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useI18n } from '../i18n';
import { FiligranaOro } from './Ornamenti';

/* ------------------------------------------------------------------ */
/* Indicatori compatti                                                 */
/* ------------------------------------------------------------------ */

export function IndicatoreLongevita({ punteggio, className }: { punteggio: number; className?: string }) {
  const { t } = useI18n();
  const pieni = Math.round(punteggio);
  const valore = punteggio.toFixed(1);
  return (
    <span
      className={cn('inline-flex items-end gap-[3px]', className)}
      role="img"
      aria-label={t('ui.longevita', { v: valore })}
      title={t('ui.longevitaBreve', { v: valore })}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={cn('w-[3px] rounded-full transition-colors', i < pieni ? 'bg-amber' : 'bg-line')}
          style={{ height: `${6 + i * 2.2}px` }}
        />
      ))}
    </span>
  );
}

export function IndicatoreScia({ punteggio, className }: { punteggio: number; className?: string }) {
  const { t } = useI18n();
  const livello = punteggio <= 2.2 ? 1 : punteggio <= 3.2 ? 2 : punteggio <= 4.1 ? 3 : 4;
  const valore = punteggio.toFixed(1);
  return (
    <span
      className={cn('inline-flex items-end gap-[3px]', className)}
      role="img"
      aria-label={t('ui.scia', { v: valore })}
      title={t('ui.sciaBreve', { v: valore })}
    >
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn('h-[9px] w-[3px] rounded-full transition-colors', i < livello ? 'bg-brass' : 'bg-line')}
        />
      ))}
    </span>
  );
}

/** Barra punteggio 0–5 (usata nel confronto e nelle sintesi). */
export function BarraPunteggio({
  valore,
  max = 5,
  etichetta,
  colore = 'bg-brass',
}: {
  valore: number;
  max?: number;
  etichetta?: string;
  colore?: string;
}) {
  const pct = Math.max(0, Math.min(100, (valore / max) * 100));
  return (
    <div className="flex items-center gap-2" title={etichetta ? `${etichetta}: ${valore}/${max}` : undefined}>
      <div className="h-1.5 min-w-[64px] flex-1 overflow-hidden rounded-full bg-line">
        <div className={cn('h-full rounded-full transition-all duration-500', colore)} style={{ width: `${pct}%` }} />
      </div>
      {etichetta ? <span className="w-8 shrink-0 text-end text-xs tabular-nums text-muted">{etichetta}</span> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Intestazioni e stati vuoti                                          */
/* ------------------------------------------------------------------ */

export function SectionHeading({
  eyebrow,
  titolo,
  sottotitolo,
  id,
  className,
  azione,
}: {
  eyebrow?: string;
  titolo: string;
  sottotitolo?: ReactNode;
  id?: string;
  className?: string;
  azione?: ReactNode;
}) {
  return (
    <div className={cn('mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8', className)}>
      <div className="max-w-2xl">
        <FiligranaOro className="mb-3" />
        {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
        <h2 id={id} className="section-title">
          {titolo}
        </h2>
        {sottotitolo ? <p className="section-lead mt-2.5">{sottotitolo}</p> : null}
      </div>
      {azione ? <div className="shrink-0">{azione}</div> : null}
    </div>
  );
}

export function EmptyState({
  icona,
  titolo,
  testo,
  azione,
  className,
}: {
  icona: ReactNode;
  titolo: string;
  testo: ReactNode;
  azione?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-surface/70 px-6 py-14 text-center',
        className,
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-gold/25 via-brass/10 to-transparent text-brass ring-1 ring-brass/35">{icona}</div>
      <h3 className="font-display text-2xl font-medium text-ink">{titolo}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{testo}</p>
      {azione ? <div className="mt-6">{azione}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modale / Drawer accessibile                                         */
/* ------------------------------------------------------------------ */

interface ModalProps {
  open: boolean;
  onClose: () => void;
  titolo: string;
  descrizione?: string;
  children: ReactNode;
  /** "center" = finestra centrale; "drawer" = pannello laterale destro */
  variante?: 'center' | 'drawer';
  larghezza?: 'sm' | 'md' | 'lg';
  footer?: ReactNode;
}

const LARGHEZZA = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
};

export function Modal({
  open,
  onClose,
  titolo,
  descrizione,
  children,
  variante = 'center',
  larghezza = 'md',
  footer,
}: ModalProps) {
  const pannelloRef = useRef<HTMLDivElement>(null);
  const titoloId = useId();
  const descId = useId();
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    const precedente = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const pannello = pannelloRef.current;
    const focalizzabili = () =>
      Array.from(
        pannello?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

    const primo = focalizzabili()[0];
    (primo ?? pannello)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const lista = focalizzabili();
        if (!lista.length) return;
        const primoEl = lista[0]!;
        const ultimoEl = lista[lista.length - 1]!;
        if (e.shiftKey && document.activeElement === primoEl) {
          e.preventDefault();
          ultimoEl.focus();
        } else if (!e.shiftKey && document.activeElement === ultimoEl) {
          e.preventDefault();
          primoEl.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      precedente?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[80] flex" role="presentation">
      <div
        className="absolute inset-0 animate-fade-in bg-black/45 backdrop-blur-[3px] dark:bg-black/65"
        onClick={onClose}
        aria-hidden="true"
      />
      {variante === 'drawer' ? (
        <div
          ref={pannelloRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titoloId}
          aria-describedby={descrizione ? descId : undefined}
          tabIndex={-1}
          className="relative ms-auto flex h-full w-full max-w-md animate-fade-in flex-col border-s border-line bg-surface shadow-lift outline-none"
        >
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
            <div>
              <h2 id={titoloId} className="font-display text-2xl font-medium text-ink">
                {titolo}
              </h2>
              {descrizione ? (
                <p id={descId} className="mt-1 text-sm text-muted">
                  {descrizione}
                </p>
              ) : null}
            </div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label={t('ui.chiudiPannello')}>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
          {footer ? <div className="border-t border-line bg-raised/60 px-5 py-4">{footer}</div> : null}
        </div>
      ) : (
        <div className="relative flex w-full items-center justify-center p-4 sm:p-6">
          <div
            ref={pannelloRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titoloId}
            aria-describedby={descrizione ? descId : undefined}
            tabIndex={-1}
            className={cn(
              'flex max-h-[90vh] w-full animate-fade-up flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-lift outline-none',
              LARGHEZZA[larghezza],
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <h2 id={titoloId} className="font-display text-2xl font-medium text-ink">
                  {titolo}
                </h2>
                {descrizione ? (
                  <p id={descId} className="mt-1 text-sm text-muted">
                    {descrizione}
                  </p>
                ) : null}
              </div>
              <button type="button" className="icon-btn" onClick={onClose} aria-label={t('ui.chiudiFinestra')}>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
            {footer ? (
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-raised/60 px-5 py-4 sm:px-6">
                {footer}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* Toggle switch accessibile                                           */
/* ------------------------------------------------------------------ */

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200',
        checked ? 'border-brass bg-brass' : 'border-line bg-line/70',
      )}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 dark:bg-[#f5f1e9]',
          checked ? 'translate-x-[22px] rtl:translate-x-[-22px]' : 'translate-x-[3px] rtl:translate-x-[-3px]',
        )}
      />
    </button>
  );
}
