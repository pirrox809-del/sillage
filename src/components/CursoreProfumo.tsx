import { useEffect, useRef } from 'react';
import cursoreSillage from '../assets/cursore-sillage.png';

/** Elementi su cui il cursore si "allarga" per segnalare che sono cliccabili. */
const SELEZIONE_INTERATTIVA =
  'a, button, [role="button"], input, select, textarea, summary, label, [data-cursore]';

/**
 * Cursore personalizzato: freccia carbone con profilo oro e goccia interna trasparente.
 * L'icona sorgente è 192×192 px con la punta esattamente in (8,8); viene mostrata a 28×28 px
 * (punta a ~1,17px) per restare discreta e nitida anche sugli schermi ad alta densità.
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
        <img src={cursoreSillage} alt="" width={28} height={28} draggable={false} />
      </div>
    </div>
  );
}
