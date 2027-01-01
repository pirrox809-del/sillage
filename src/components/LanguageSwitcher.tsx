import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { precaricaLingua, useI18n, type Lingua } from '../i18n';
import { cn } from '../lib/utils';
import { Bandiera } from './Bandiera';

interface Props {
  /** "header" = pulsante con menu a discesa; "menu" = griglia per il menu mobile. */
  variante?: 'header' | 'menu';
}

export function LanguageSwitcher({ variante = 'header' }: Props) {
  const { lingua, info, lingue, setLingua, t } = useI18n();
  const [aperto, setAperto] = useState(false);
  const contenitoreRef = useRef<HTMLDivElement>(null);
  const pulsanteRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const scegli = (codice: Lingua) => {
    setLingua(codice);
    setAperto(false);
    pulsanteRef.current?.focus();
  };

  useEffect(() => {
    if (!aperto) return;
    const onPointer = (e: PointerEvent) => {
      if (!contenitoreRef.current?.contains(e.target as Node)) setAperto(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [aperto]);

  useEffect(() => {
    if (!aperto) return;
    const lista = contenitoreRef.current?.querySelector<HTMLElement>('[role="listbox"]');
    const attivo = lista?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    (attivo ?? lista?.querySelector<HTMLButtonElement>('button'))?.focus();
  }, [aperto]);

  const onListaKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const voci = Array.from(
      e.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="option"]'),
    );
    if (!voci.length) return;
    const indice = voci.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      voci[(indice + 1) % voci.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      voci[(indice - 1 + voci.length) % voci.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      voci[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      voci[voci.length - 1]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setAperto(false);
      pulsanteRef.current?.focus();
    } else if (e.key === 'Tab') {
      setAperto(false);
    }
  };

  if (variante === 'menu') {
    return (
      <div className="mt-3 border-t border-line px-1 pt-4">
        <p className="eyebrow mb-2.5">{t('lingua.scegli')}</p>
        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={t('lingua.elenco')}>
          {lingue.map((l) => {
            const attiva = l.code === lingua;
            return (
              <button
                key={l.code}
                type="button"
                lang={l.code}
                dir="ltr"
                aria-pressed={attiva}
                onPointerEnter={() => precaricaLingua(l.code)}
                onFocus={() => precaricaLingua(l.code)}
                onPointerDown={() => precaricaLingua(l.code)}
                onClick={() => setLingua(l.code)}
                className={cn(
                  'flex min-h-12 items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-start text-sm font-medium transition-colors',
                  attiva
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-raised/60 text-ink hover:bg-ink/5',
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Bandiera lingua={l.code} className="h-3.5 w-[21px]" />
                  <span className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate">{l.nativo}</span>
                    <span
                      dir="ltr"
                      className={cn('text-[10px] font-semibold uppercase tracking-[0.14em]', attiva ? 'text-paper/70' : 'text-muted')}
                    >
                      {l.breve}
                    </span>
                  </span>
                </span>
                {attiva ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={contenitoreRef}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && aperto) {
          setAperto(false);
          pulsanteRef.current?.focus();
        }
      }}
    >
      <button
        ref={pulsanteRef}
        type="button"
        dir="ltr"
        aria-haspopup="listbox"
        aria-expanded={aperto}
        aria-controls={listId}
        aria-label={`${t('lingua.scegli')} — ${t('lingua.corrente', { lingua: info.nativo })}`}
        title={t('lingua.scegli')}
        onClick={() => setAperto((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setAperto(true);
          }
        }}
        className="language-switcher__trigger inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-raised/70 px-3 text-ink transition-colors duration-200 hover:border-ink/25 hover:bg-ink/5"
      >
        <Bandiera lingua={lingua} />
        <span aria-hidden="true" className="text-xs font-semibold leading-none">
          {info.breve}
        </span>
        <ChevronDown
          className={cn('h-3.5 w-3.5 shrink-0 transition-transform duration-200', aperto && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {aperto ? (
        <div
          id={listId}
          role="listbox"
          aria-label={t('lingua.elenco')}
          onKeyDown={onListaKeyDown}
          className="absolute end-0 top-full z-[60] mt-2 max-h-[min(70vh,420px)] w-64 animate-fade-up overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-lift"
        >
          {lingue.map((l) => {
            const attiva = l.code === lingua;
            return (
              <button
                key={l.code}
                type="button"
                role="option"
                aria-selected={attiva}
                lang={l.code}
                dir="ltr"
                onPointerEnter={() => precaricaLingua(l.code)}
                onFocus={() => precaricaLingua(l.code)}
                onPointerDown={() => precaricaLingua(l.code)}
                onClick={() => scegli(l.code)}
                className={cn(
                  'flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-start transition-colors',
                  attiva ? 'bg-ink text-paper' : 'text-ink hover:bg-ink/5',
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Bandiera lingua={l.code} className="h-4 w-6 rounded-[3px]" />
                  <span className="flex min-w-0 flex-col leading-tight">
                    <span className="truncate text-sm font-medium">{l.nativo}</span>
                    <span
                      dir="ltr"
                      className={cn(
                        'text-[10px] font-semibold uppercase tracking-[0.14em]',
                        attiva ? 'text-paper/65' : 'text-muted',
                      )}
                    >
                      {l.inglese}
                    </span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span
                    dir="ltr"
                    className={cn(
                      'text-[10px] font-semibold uppercase tracking-[0.14em]',
                      attiva ? 'text-paper/65' : 'text-muted',
                    )}
                  >
                    {l.breve}
                  </span>
                  {attiva ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
