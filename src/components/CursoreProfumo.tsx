import { useEffect, useRef } from 'react';

/** Elementi su cui il cursore si "allarga" per segnalare che sono cliccabili. */
const SELEZIONE_INTERATTIVA =
  'a, button, [role="button"], input, select, textarea, summary, label, [data-cursore]';

/*
 * Geometria del flacone in coordinate locali (1 unità = 1 px, punta dell'ugello in 0,0).
 * Il gruppo viene traslato in (2,2) e ruotato di -42° dentro un viewBox 34×36.
 */

/** Corpo slanciato: collo, spalle sfaccettate, fianchi dritti, base a chamfer. */
const CORPO_VETRO =
  'M -1.5 11.4 H 1.5 V 12.35 L 4.3 14.9 Q 5.4 16.1 5.4 17.6 V 31.2 L 4.35 34.35 Q 4.15 35.2 3.3 35.2 H -3.3 Q -4.15 35.2 -4.35 34.35 L -5.4 31.2 V 17.6 Q -5.4 16.1 -4.3 14.9 L -1.5 12.35 Z';

/** Testina erogatrice affusolata. */
const EROGATORE = 'M -1.35 2 H 1.35 L 1.7 5.4 Q 1.76 5.95 1.2 5.95 H -1.2 Q -1.76 5.95 -1.7 5.4 Z';

/** Ugello dell'atomizzatore: cupola con apice esattamente in (0,0). */
const UGELLO =
  'M -1.15 2.15 V 1.15 C -1.15 0.45 -0.68 0 0 0 C 0.68 0 1.15 0.45 1.15 1.15 V 2.15 Z';

/** Fiocco pendente dal collare (cordino, nodo e nappa). */
const CORDINO = 'M -2.95 7.5 C -4.85 7.95 -6.15 10.15 -6.5 13';
const NAPPA =
  'M -7.15 14.05 C -7.32 15.5 -7 17.05 -6.5 18.55 C -6 17.05 -5.68 15.5 -5.85 14.05 Q -6.5 14.5 -7.15 14.05 Z';

/** Sagoma esterna completa (alone di contrasto e vetro di base). */
function Sagoma() {
  return (
    <>
      <rect x="-1.5" y="8.9" width="3" height="2.9" />
      <path d={CORPO_VETRO} />
      <rect x="-2.95" y="6.35" width="5.9" height="1.95" rx="0.65" />
      <rect x="-2.05" y="8.2" width="4.1" height="0.95" rx="0.35" />
      <path d={EROGATORE} />
      <path d={UGELLO} />
    </>
  );
}

/**
 * Cursore personalizzato: flacone da profumo snello e inclinato di 42°, con atomizzatore
 * come punta, ghiera zigrinata, vetro sfaccettato, liquido, etichetta incisa e nappa.
 * Posizione scritta 1:1 sull'evento di movimento, agganciata ai pixel fisici dello schermo.
 */
export function CursoreProfumo() {
  const riferimento = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const nodo = riferimento.current;
    if (!nodo) return;
    const radice = document.documentElement;

    let visibile = false;
    let ultimoBersaglio: Element | null = null;

    const aggiornaBersaglio = (bersaglio: EventTarget | null) => {
      const elemento = bersaglio instanceof Element ? bersaglio : null;
      if (elemento === ultimoBersaglio) return;
      ultimoBersaglio = elemento;
      nodo.classList.toggle('is-interattivo', !!elemento?.closest(SELEZIONE_INTERATTIVA));
    };

    const mostra = () => {
      if (visibile) return;
      visibile = true;
      radice.classList.add('cursore-sillage');
      nodo.classList.add('is-visibile');
    };

    const nascondi = () => {
      if (!visibile) return;
      visibile = false;
      radice.classList.remove('cursore-sillage');
      nodo.classList.remove('is-visibile', 'is-interattivo', 'is-premuto');
      ultimoBersaglio = null;
    };

    const muovi = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      // Aggancio al pixel fisico: bordi del disegno sempre nitidi, nessun ricampionamento.
      const dpr = window.devicePixelRatio || 1;
      const x = Math.round(e.clientX * dpr) / dpr;
      const y = Math.round(e.clientY * dpr) / dpr;
      nodo.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      mostra();
      aggiornaBersaglio(e.target);
    };

    const esci = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (!e.relatedTarget) nascondi();
    };

    const giu = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' && e.button === 0) nodo.classList.add('is-premuto');
    };

    const su = () => nodo.classList.remove('is-premuto');

    const suVisibilita = () => {
      if (document.hidden) nascondi();
    };

    // pointerrawupdate (dove disponibile) arriva prima di pointermove: meno ritardo.
    const eventoMovimento = 'onpointerrawupdate' in window ? 'pointerrawupdate' : 'pointermove';
    const opzioni: AddEventListenerOptions = { passive: true };

    window.addEventListener(eventoMovimento, muovi as EventListener, opzioni);
    window.addEventListener('pointerover', muovi as EventListener, opzioni);
    document.addEventListener('pointerout', esci as EventListener, opzioni);
    window.addEventListener('pointerdown', giu as EventListener, opzioni);
    window.addEventListener('pointerup', su, opzioni);
    window.addEventListener('pointercancel', su, opzioni);
    window.addEventListener('blur', nascondi);
    document.addEventListener('visibilitychange', suVisibilita);

    return () => {
      window.removeEventListener(eventoMovimento, muovi as EventListener);
      window.removeEventListener('pointerover', muovi as EventListener);
      document.removeEventListener('pointerout', esci as EventListener);
      window.removeEventListener('pointerdown', giu as EventListener);
      window.removeEventListener('pointerup', su);
      window.removeEventListener('pointercancel', su);
      window.removeEventListener('blur', nascondi);
      document.removeEventListener('visibilitychange', suVisibilita);
      radice.classList.remove('cursore-sillage');
    };
  }, []);

  return (
    <div ref={riferimento} className="cursore-profumo" aria-hidden="true">
      <div className="cursore-profumo__corpo">
        {/* 34×36 px, punta dell'ugello a (2,2) px */}
        <svg viewBox="0 0 34 36" width="34" height="36" fill="none" focusable="false">
          <defs>
            <linearGradient id="cur-oro" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="rgb(var(--c-gold-hi))" />
              <stop offset="0.5" stopColor="rgb(var(--c-gold))" />
              <stop offset="1" stopColor="rgb(var(--c-gold-deep))" />
            </linearGradient>
            <linearGradient id="cur-oro-chiaro" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgb(var(--c-gold-hi))" />
              <stop offset="1" stopColor="rgb(var(--c-gold))" />
            </linearGradient>
            <linearGradient id="cur-oro-scuro" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgb(var(--c-gold))" />
              <stop offset="1" stopColor="rgb(var(--c-gold-deep))" />
            </linearGradient>
            <linearGradient id="cur-liquido" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgb(var(--c-gold-hi))" />
              <stop offset="0.45" stopColor="rgb(var(--c-gold))" />
              <stop offset="1" stopColor="rgb(var(--c-gold-deep))" />
            </linearGradient>
            <clipPath id="cur-vetro-clip">
              <path d={CORPO_VETRO} />
            </clipPath>
          </defs>

          <g transform="translate(2 2) rotate(-42)">
            {/* alone di contrasto: rende il flacone leggibile su foto e superfici scure */}
            <g fill="rgb(var(--c-paper))" stroke="rgb(var(--c-paper))" strokeWidth="2.6" strokeLinejoin="round">
              <Sagoma />
            </g>

            {/* fiocco: alone, poi cordino, nodo e nappa */}
            <g fill="rgb(var(--c-paper))" stroke="rgb(var(--c-paper))" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d={CORDINO} />
              <circle cx="-6.5" cy="13.45" r="0.62" />
              <path d={NAPPA} />
            </g>
            <path d={CORDINO} stroke="rgb(var(--c-gold))" strokeWidth="0.62" strokeLinecap="round" />
            <path d={NAPPA} fill="url(#cur-oro)" stroke="rgb(var(--c-ink))" strokeWidth="0.45" strokeLinejoin="round" />
            <path d="M -6.5 14.75 V 17.3" stroke="rgb(var(--c-ink))" strokeWidth="0.25" strokeLinecap="round" opacity="0.3" />
            <circle cx="-6.5" cy="13.45" r="0.62" fill="rgb(var(--c-gold-hi))" stroke="rgb(var(--c-ink))" strokeWidth="0.45" />

            {/* vetro di base */}
            <g fill="rgb(var(--c-paper))" stroke="rgb(var(--c-ink))" strokeWidth="1.2" strokeLinejoin="round">
              <Sagoma />
            </g>

            {/* contenuto del flacone, ritagliato sul corpo */}
            <g clipPath="url(#cur-vetro-clip)">
              <rect x="-6" y="19.4" width="12" height="16.5" fill="url(#cur-liquido)" />
              <ellipse cx="0" cy="19.4" rx="5.5" ry="0.95" fill="rgb(var(--c-gold-hi))" />
              <path
                d="M -5.4 20.7 C -2.7 21.25 2.7 21.25 5.4 20.7"
                stroke="rgb(var(--c-gold-deep))"
                strokeWidth="0.4"
                opacity="0.4"
              />

              {/* bollicine sottili nel liquido */}
              <g fill="rgb(var(--c-gold-hi))" opacity="0.78">
                <circle cx="3.45" cy="24.7" r="0.42" />
                <circle cx="-3.85" cy="27.2" r="0.46" />
                <circle cx="-1.5" cy="30.8" r="0.34" />
                <circle cx="2.6" cy="32.3" r="0.32" />
                <circle cx="-3.2" cy="32.5" r="0.3" />
              </g>

              {/* fondo spesso e riflessi sul vetro */}
              <path d="M -3.2 33.9 H 3.2" stroke="rgb(255 255 255)" strokeWidth="0.45" strokeLinecap="round" opacity="0.35" />
              <path
                d="M -3.6 17.4 C -3.8 20.5 -3.8 26.2 -3.6 30.2"
                stroke="rgb(255 255 255)"
                strokeWidth="0.7"
                strokeLinecap="round"
                opacity="0.5"
              />
              <path d="M 4.1 18.6 V 21.8" stroke="rgb(255 255 255)" strokeWidth="0.5" strokeLinecap="round" opacity="0.35" />
              <path
                d="M -2.05 13.55 L -3.65 14.95"
                stroke="rgb(255 255 255)"
                strokeWidth="0.45"
                strokeLinecap="round"
                opacity="0.45"
              />

              {/* cartiglio inciso: doppio filetto, losanga e due righe */}
              <rect x="-2.7" y="22.25" width="5.4" height="6.3" rx="0.85" fill="rgb(var(--c-paper))" opacity="0.95" />
              <rect
                x="-2.7"
                y="22.25"
                width="5.4"
                height="6.3"
                rx="0.85"
                stroke="rgb(var(--c-gold-deep))"
                strokeWidth="0.5"
              />
              <rect
                x="-2.08"
                y="22.88"
                width="4.16"
                height="5.04"
                rx="0.45"
                stroke="rgb(var(--c-gold))"
                strokeWidth="0.3"
                opacity="0.75"
              />
              <path d="M 0 23.7 L 0.6 24.3 L 0 24.9 L -0.6 24.3 Z" fill="rgb(var(--c-gold))" />
              <path d="M -1.3 25.85 H 1.3" stroke="rgb(var(--c-ink))" strokeWidth="0.4" strokeLinecap="round" opacity="0.5" />
              <path d="M -0.75 26.75 H 0.75" stroke="rgb(var(--c-ink))" strokeWidth="0.32" strokeLinecap="round" opacity="0.4" />
            </g>

            {/* fascia in oro sul collo di vetro */}
            <rect x="-1.72" y="10.05" width="3.44" height="0.95" rx="0.3" fill="url(#cur-oro)" stroke="rgb(var(--c-ink))" strokeWidth="0.55" />

            {/* atomizzatore: anello, ghiera zigrinata, testina e ugello */}
            <rect
              x="-2.5"
              y="5.75"
              width="5"
              height="0.8"
              rx="0.35"
              fill="url(#cur-oro-chiaro)"
              stroke="rgb(var(--c-ink))"
              strokeWidth="0.9"
            />
            <rect x="-2.95" y="6.35" width="5.9" height="1.95" rx="0.65" fill="url(#cur-oro)" stroke="rgb(var(--c-ink))" strokeWidth="1" />
            <path
              d="M -2.2 6.85 V 7.8 M -1.32 6.85 V 7.8 M -0.44 6.85 V 7.8 M 0.44 6.85 V 7.8 M 1.32 6.85 V 7.8 M 2.2 6.85 V 7.8"
              stroke="rgb(var(--c-ink))"
              strokeWidth="0.3"
              strokeLinecap="round"
              opacity="0.45"
            />
            <path d="M -2.3 6.95 H -0.5" stroke="rgb(255 255 255)" strokeWidth="0.35" strokeLinecap="round" opacity="0.5" />
            <rect
              x="-2.05"
              y="8.2"
              width="4.1"
              height="0.95"
              rx="0.35"
              fill="url(#cur-oro-chiaro)"
              stroke="rgb(var(--c-ink))"
              strokeWidth="0.9"
            />

            <path d={EROGATORE} fill="url(#cur-oro-scuro)" stroke="rgb(var(--c-ink))" strokeWidth="0.95" strokeLinejoin="round" />
            <path d="M -0.95 2.55 V 5.1" stroke="rgb(255 255 255)" strokeWidth="0.42" strokeLinecap="round" opacity="0.5" />
            <path d="M 1.1 2.5 V 5.35" stroke="rgb(var(--c-ink))" strokeWidth="0.3" strokeLinecap="round" opacity="0.3" />

            <path d={UGELLO} fill="url(#cur-oro-chiaro)" stroke="rgb(var(--c-ink))" strokeWidth="0.95" strokeLinejoin="round" />
            {/* foro dell'atomizzatore */}
            <circle cx="0" cy="0.9" r="0.38" fill="rgb(var(--c-ink))" />

            {/* scintilla e gocciolina decorative */}
            <path
              d="M 8.2 11.55 L 8.62 12.88 L 9.95 13.3 L 8.62 13.72 L 8.2 15.05 L 7.78 13.72 L 6.45 13.3 L 7.78 12.88 Z"
              fill="rgb(var(--c-gold-hi))"
              stroke="rgb(var(--c-paper))"
              strokeWidth="1.05"
              strokeLinejoin="round"
              paintOrder="stroke"
            />
            <circle
              cx="10"
              cy="17.2"
              r="0.45"
              fill="rgb(var(--c-gold-hi))"
              stroke="rgb(var(--c-paper))"
              strokeWidth="0.95"
              paintOrder="stroke"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
