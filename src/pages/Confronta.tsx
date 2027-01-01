import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowRight, GitCompare, Info, Plus, Search, Trash2, X } from 'lucide-react';
import type { Fragrance } from '../types/fragrance';
import { COMPARE_MAX, COMPARE_MIN, useApp } from '../store/AppStore';
import {
  badgeConcentrazione,
  corrispondeRicerca,
  etichettaFormato,
  etichettaNota,
  euroPerMl,
  euroPerMlFormato,
  formatoPieno,
  linkProfilo,
  migliorFormatoPerMl,
  notaCanonica,
  notaInElenco,
  noteComuni,
  prezzoPartenza,
  prezzoPieno,
  punteggioProiezione,
} from '../lib/fragrance';
import {
  DISCLAIMER_PREZZI,
  DISCLAIMER_RESa,
  STAGIONI,
} from '../data/metadati';
import { cn, confrontaTesti, formatEuro, formatNumero } from '../lib/utils';
import { useI18n } from '../i18n';
import { BottleImage } from '../components/BottleImage';
import { CompareRadar } from '../components/charts';
import { BarraPunteggio, EmptyState, Modal } from '../components/ui';
import { FiligranaOro } from '../components/Ornamenti';

const COLORI_CONFRONTO = ['#B08D57', '#5C7259', '#9C4F4F', '#4F5D75'];

const COLORI_FASCIA: Record<string, string> = {
  Lusso: 'bg-ink text-paper',
  Designer: 'bg-brass/15 text-brass',
  Medio: 'bg-sage/15 text-sage',
  Economico: 'bg-amber/15 text-amber',
};

/**
 * Sostituisce un segnaposto del testo tradotto con un frammento evidenziato,
 * così l'ordine delle parole resta quello della lingua attiva.
 */
function conRilievo(
  testo: string,
  segnaposto: string,
  valore: ReactNode,
  classe: string,
  tag: 'strong' | 'em' = 'strong',
): ReactNode {
  const parti = testo.split(segnaposto);
  if (parti.length < 2) return testo;
  const Tag = tag;
  return (
    <>
      {parti[0]}
      <Tag className={classe}>{valore}</Tag>
      {parti.slice(1).join(segnaposto)}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Piccoli elementi riusabili                                          */
/* ------------------------------------------------------------------ */

function Punteggio({
  valore,
  max,
  testo,
  colore,
}: {
  valore: number;
  max: number;
  testo: string;
  colore?: string;
}) {
  return (
    <div>
      <span className="block text-[12.5px] leading-snug text-ink">{testo}</span>
      <div className="mt-1.5">
        <BarraPunteggio valore={valore} max={max} colore={colore} />
      </div>
    </div>
  );
}

function ElencoNote({ note, comuni }: { note: string[]; comuni: string[] }) {
  if (!note.length) return <span className="text-muted">—</span>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {note.map((n) => {
        const comune = notaInElenco(n, comuni);
        return (
          <li
            key={n}
            className={cn(
              'rounded-full px-2 py-0.5 text-[11.5px] leading-snug',
              comune
                ? 'bg-brass/20 font-medium text-ink ring-1 ring-brass/40'
                : 'bg-ink/5 text-ink/75',
            )}
          >
            {etichettaNota(notaCanonica(n))}
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Sintesi del confronto                                               */
/* ------------------------------------------------------------------ */

interface Sintesi {
  ideale: string[];
  punti: string[];
  attenzioni: string[];
}

type Traduci = (chiave: string, vars?: Record<string, string | number>) => string;
type TraduciFrase = (testo: string) => string;

function costruisciSintesi(f: Fragrance, tutti: Fragrance[], t: Traduci, tl: TraduciFrase): Sintesi {
  const stagioni = STAGIONI.map((s) => ({ label: s.label, valore: f.stagioni[s.value] })).sort(
    (a, b) => b.valore - a.valore,
  );
  const migliore = stagioni[0]!;
  const debole = stagioni[stagioni.length - 1]!;

  const ideale: string[] = [];
  ideale.push(t('confronta.sintesi.stagioneMigliore', { stagione: tl(migliore.label), valore: migliore.valore }));
  if (f.occasioni.length) {
    ideale.push(
      t('confronta.sintesi.contesti', {
        contesti: f.occasioni.slice(0, 2).map((o) => tl(o)).join(', '),
      }),
    );
  }
  const g = f.giorno_vs_notte.giorno;
  const n = f.giorno_vs_notte.notte;
  ideale.push(
    g >= n + 15
      ? t('confronta.sintesi.piuGiorno', { valore: g })
      : n >= g + 15
        ? t('confronta.sintesi.piuSera', { valore: n })
        : t('confronta.sintesi.equilibrato'),
  );

  const punti: string[] = [];
  if (tutti.length > 1) {
    const maxLong = Math.max(...tutti.map((p) => p.metriche.punteggio_longevita));
    const maxScia = Math.max(...tutti.map((p) => p.metriche.punteggio_scia));
    const maxVers = Math.max(...tutti.map((p) => p.metriche.versatilita));
    const maxQp = Math.max(...tutti.map((p) => p.metriche.rapporto_qualita_prezzo));
    const mlValidi = tutti.map((p) => euroPerMl(p)).filter((v) => v > 0);
    const minMl = mlValidi.length ? Math.min(...mlValidi) : 0;
    const ml = euroPerMl(f);

    if (f.metriche.punteggio_longevita === maxLong) {
      punti.push(
        t('confronta.sintesi.longevitaMassima', {
          punteggio: formatNumero(f.metriche.punteggio_longevita, 1),
          min: f.metriche.longevita_ore_min,
          max: f.metriche.longevita_ore_max,
        }),
      );
    }
    if (f.metriche.punteggio_scia === maxScia) {
      punti.push(
        t('confronta.sintesi.sciaPiuPresente', {
          scia: tl(f.metriche.scia),
          punteggio: formatNumero(f.metriche.punteggio_scia, 1),
        }),
      );
    }
    if (f.metriche.versatilita === maxVers) {
      punti.push(t('confronta.sintesi.piuVersatile', { punteggio: formatNumero(f.metriche.versatilita, 1) }));
    }
    if (f.metriche.rapporto_qualita_prezzo === maxQp) {
      punti.push(
        t('confronta.sintesi.migliorQualitaPrezzo', {
          punteggio: formatNumero(f.metriche.rapporto_qualita_prezzo, 1),
        }),
      );
    }
    if (ml > 0 && ml === minMl) {
      punti.push(t('confronta.sintesi.costoMlPiuBasso', { prezzo: formatEuro(ml, 2) }));
    }
  }
  if (punti.length < 2) {
    punti.push(t('confronta.sintesi.valutazioneMedia', { punteggio: formatNumero(f.metriche.valutazione_media, 1) }));
  }
  if (punti.length < 2) {
    punti.push(
      t('confronta.sintesi.resaStimata', {
        min: f.metriche.longevita_ore_min,
        max: f.metriche.longevita_ore_max,
        scia: tl(f.metriche.scia),
      }),
    );
  }

  const attenzioni: string[] = [];
  if (tutti.length > 1) {
    const mlValidi = tutti.map((p) => euroPerMl(p)).filter((v) => v > 0);
    const maxMl = mlValidi.length ? Math.max(...mlValidi) : 0;
    if (maxMl > 0 && euroPerMl(f) === maxMl) {
      attenzioni.push(t('confronta.sintesi.costoMlPiuAlto', { prezzo: formatEuro(euroPerMl(f), 2) }));
    }
  }
  if (debole.valore < 50) {
    attenzioni.push(t('confronta.sintesi.pocoIndicato', { stagione: tl(debole.label), valore: debole.valore }));
  }
  if (
    (f.metriche.scia === 'Intensa' || f.metriche.scia === 'Marcata') &&
    f.occasioni.includes('Ufficio/Scuola')
  ) {
    attenzioni.push(t('confronta.sintesi.sciaImportante'));
  }
  if (['Extrait', 'Parfum', 'Olio'].includes(f.concentrazione)) {
    attenzioni.push(t('confronta.sintesi.concentrazioneAlta'));
  }
  if (!attenzioni.length) {
    attenzioni.push(t('confronta.sintesi.nessunaControindicazione'));
  }

  return {
    ideale: ideale.slice(0, 3),
    punti: punti.slice(0, 3),
    attenzioni: attenzioni.slice(0, 3),
  };
}

/* ------------------------------------------------------------------ */
/* Selettore profumi (modale)                                          */
/* ------------------------------------------------------------------ */

function SelettoreConfronto({
  open,
  onClose,
  catalogo,
  esclusi,
  totale,
  onAggiungi,
}: {
  open: boolean;
  onClose: () => void;
  catalogo: Fragrance[];
  esclusi: string[];
  totale: number;
  onAggiungi: (f: Fragrance) => void;
}) {
  const { t, tl } = useI18n();
  const [q, setQ] = useState('');

  useEffect(() => {
    if (!open) setQ('');
  }, [open]);

  const candidati = useMemo(() => {
    return catalogo
      .filter((f) => !esclusi.includes(f.id) && corrispondeRicerca(f, q))
      .sort(
        (a, b) =>
          (b.popolarita ?? 0) - (a.popolarita ?? 0) ||
          confrontaTesti(a.brand, b.brand) ||
          confrontaTesti(a.nome, b.nome),
      );
  }, [catalogo, esclusi, q]);

  const pieno = totale >= COMPARE_MAX;

  return (
    <Modal
      open={open}
      onClose={onClose}
      titolo={t('confronta.selettore.titolo')}
      descrizione={t('confronta.selettore.descrizione', { min: COMPARE_MIN, max: COMPARE_MAX })}
      larghezza="md"
      footer={
        <button type="button" className="btn-primary" onClick={onClose}>
          {t('confronta.selettore.fine')}
        </button>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">
          {conRilievo(
            t('confronta.selettore.selezionati', { max: COMPARE_MAX }),
            '{n}',
            totale,
            'font-semibold text-ink',
          )}
        </p>
        {pieno ? <span className="badge bg-amber/15 text-amber">{t('confronta.completo')}</span> : null}
      </div>

      <div className="relative mt-3">
        <Search
          className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('confronta.selettore.placeholder')}
          className="input !ps-10"
          aria-label={t('confronta.selettore.cercaAria')}
        />
      </div>

      {candidati.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
          {t('confronta.selettore.nessunRisultato', { q })}
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {candidati.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-raised/60 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {f.nome}
                  {f._custom ? (
                    <span className="ms-2 badge bg-sage/15 text-sage">{t('confronta.importato')}</span>
                  ) : null}
                </p>
                <p className="truncate text-xs text-muted">
                  {f.brand} · {tl(f.famiglia_principale)} · {badgeConcentrazione(f)} · {formatEuro(prezzoPartenza(f))}
                </p>
              </div>
              <button
                type="button"
                className="btn-outline shrink-0 !px-3 !py-1.5 !text-xs"
                disabled={pieno}
                onClick={() => onAggiungi(f)}
                aria-label={t('confronta.selettore.aggiungiAria', { nome: f.nome, brand: f.brand })}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> {t('confronta.selettore.aggiungi')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Pagina                                                              */
/* ------------------------------------------------------------------ */

export function Confronta() {
  const { t, tl } = useI18n();
  const {
    catalogo,
    confronto,
    toggleConfronto,
    rimuoviDalConfronto,
    svuotaConfronto,
    notify,
  } = useApp();
  const [pickerAperto, setPickerAperto] = useState(false);

  useEffect(() => {
    document.title = t('confronta.meta.titolo');
  }, [t]);

  const perId = useMemo(() => new Map(catalogo.map((f) => [f.id, f])), [catalogo]);
  const profumi = useMemo(
    () => confronto.map((id) => perId.get(id)).filter((f): f is Fragrance => Boolean(f)),
    [confronto, perId],
  );
  const comuni = useMemo(() => noteComuni(profumi), [profumi]);

  const suggeriti = useMemo(
    () =>
      [...catalogo]
        .sort(
          (a, b) =>
            (b.popolarita ?? 0) - (a.popolarita ?? 0) ||
            confrontaTesti(a.nome, b.nome),
        )
        .slice(0, 4),
    [catalogo],
  );

  const aggiungi = (f: Fragrance) => {
    const esito = toggleConfronto(f.id);
    if (esito === 'added') notify(t('confronta.notify.aggiunto'));
  };

  const rimuovi = (f: Fragrance) => {
    rimuoviDalConfronto(f.id);
    notify(t('confronta.notify.rimosso', { nome: f.nome }));
  };

  const svuota = () => {
    svuotaConfronto();
    notify(t('confronta.notify.svuotato'));
  };

  const gruppi = useMemo<
    { titolo: string; righe: { etichetta: string; render: (f: Fragrance) => ReactNode }[] }[]
  >(
    () => [
      {
        titolo: t('confronta.gruppo.identita'),
        righe: [
          {
            etichetta: t('confronta.riga.famiglia'),
            render: (f) => (
              <>
                <span className="font-medium text-ink">{tl(f.famiglia_principale)}</span>
                <span className="mt-0.5 block text-muted">{tl(f.sottofamiglia)}</span>
              </>
            ),
          },
          {
            etichetta: t('confronta.riga.concentrazione'),
            render: (f) => tl(f.concentrazione),
          },
          {
            etichetta: t('confronta.riga.genere'),
            render: (f) => tl(f.genere_percepito),
          },
          {
            etichetta: t('confronta.riga.anno'),
            render: (f) => f.anno,
          },
          {
            etichetta: t('confronta.riga.profumiere'),
            render: (f) => tl(f.profumiere),
          },
          {
            etichetta: t('confronta.riga.tipoBrand'),
            render: (f) => tl(f.tipo_brand),
          },
        ],
      },
      {
        titolo: t('confronta.gruppo.prezzi'),
        righe: [
          {
            etichetta: t('confronta.riga.prezzoPartenza'),
            render: (f) => (
              <>
                <span className="font-display text-lg font-semibold leading-none text-ink">
                  {formatEuro(prezzoPartenza(f))}
                </span>
                <span className="mt-1 block text-[11.5px] text-muted">{t('confronta.cella.formatoPiuPiccolo')}</span>
              </>
            ),
          },
          {
            etichetta: t('confronta.riga.formatoPieno'),
            render: (f) => {
              const fp = formatoPieno(f);
              if (!fp) return '—';
              return (
                <>
                  <span className="font-medium text-ink">{formatEuro(prezzoPieno(f))}</span>
                  <span className="mt-0.5 block text-[11.5px] text-muted">{etichettaFormato(fp)}</span>
                </>
              );
            },
          },
          {
            etichetta: t('confronta.riga.costoMl'),
            render: (f) => (
              <>
                <span className="font-semibold tabular-nums text-ink">{formatEuro(euroPerMl(f), 2)}</span>
                <span className="text-muted">/ml</span>
                <span className="mt-0.5 block text-[11.5px] text-muted">{t('confronta.cella.sulFormatoPieno')}</span>
              </>
            ),
          },
          {
            etichetta: t('confronta.riga.fasciaPrezzo'),
            render: (f) => (
              <span className={cn('badge', COLORI_FASCIA[f.fascia_prezzo] ?? 'bg-raised text-ink')}>
                {tl(f.fascia_prezzo)}
              </span>
            ),
          },
          {
            etichetta: t('confronta.riga.migliorEuroMl'),
            render: (f) => {
              const m = migliorFormatoPerMl(f);
              if (!m) return '—';
              return (
                <>
                  <span className="font-medium text-ink">{formatEuro(euroPerMlFormato(m), 2)}/ml</span>
                  <span className="mt-0.5 block text-[11.5px] text-muted">{etichettaFormato(m)}</span>
                </>
              );
            },
          },
          {
            etichetta: t('confronta.riga.formatiDisponibili'),
            render: (f) => t('confronta.cella.formati', { n: f.prezzi_formati.length }),
          },
        ],
      },
      {
        titolo: t('confronta.gruppo.prestazioni'),
        righe: [
          {
            etichetta: t('confronta.riga.longevita'),
            render: (f) => (
              <Punteggio
                valore={f.metriche.punteggio_longevita}
                max={5}
                testo={t('confronta.cella.longevitaTesto', {
                  min: f.metriche.longevita_ore_min,
                  max: f.metriche.longevita_ore_max,
                  punteggio: formatNumero(f.metriche.punteggio_longevita, 1),
                })}
                colore="bg-amber"
              />
            ),
          },
          {
            etichetta: t('confronta.riga.scia'),
            render: (f) => (
              <Punteggio
                valore={f.metriche.punteggio_scia}
                max={5}
                testo={t('confronta.cella.sciaTesto', {
                  scia: tl(f.metriche.scia),
                  punteggio: formatNumero(f.metriche.punteggio_scia, 1),
                })}
                colore="bg-brass"
              />
            ),
          },
          {
            etichetta: t('confronta.riga.proiezione'),
            render: (f) => (
              <Punteggio
                valore={punteggioProiezione(f)}
                max={5}
                testo={tl(f.metriche.proiezione)}
                colore="bg-brass"
              />
            ),
          },
          {
            etichetta: t('confronta.riga.versatilita'),
            render: (f) => (
              <Punteggio
                valore={f.metriche.versatilita}
                max={5}
                testo={`${formatNumero(f.metriche.versatilita, 1)}/5`}
                colore="bg-sage"
              />
            ),
          },
          {
            etichetta: t('confronta.riga.qualitaPrezzo'),
            render: (f) => (
              <Punteggio
                valore={f.metriche.rapporto_qualita_prezzo}
                max={5}
                testo={`${formatNumero(f.metriche.rapporto_qualita_prezzo, 1)}/5`}
                colore="bg-sage"
              />
            ),
          },
          {
            etichetta: t('confronta.riga.valutazioneMedia'),
            render: (f) => (
              <Punteggio
                valore={f.metriche.valutazione_media}
                max={5}
                testo={`${formatNumero(f.metriche.valutazione_media, 1)}/5`}
                colore="bg-amber"
              />
            ),
          },
        ],
      },
      {
        titolo: t('confronta.gruppo.stagioni'),
        righe: [
          ...STAGIONI.map((s) => ({
            etichetta: tl(s.label),
            render: (f: Fragrance) => (
              <Punteggio
                valore={f.stagioni[s.value]}
                max={100}
                testo={`${f.stagioni[s.value]}/100`}
                colore="bg-sage"
              />
            ),
          })),
          {
            etichetta: t('confronta.riga.giornoNotte'),
            render: (f) => (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-11 shrink-0 text-[11px] text-muted">{t('confronta.cella.giorno')}</span>
                  <BarraPunteggio valore={f.giorno_vs_notte.giorno} max={100} etichetta={String(f.giorno_vs_notte.giorno)} colore="bg-amber" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-11 shrink-0 text-[11px] text-muted">{t('confronta.cella.notte')}</span>
                  <BarraPunteggio valore={f.giorno_vs_notte.notte} max={100} etichetta={String(f.giorno_vs_notte.notte)} colore="bg-[#4F5D75]" />
                </div>
              </div>
            ),
          },
          {
            etichetta: t('confronta.riga.occasioni'),
            render: (f) => (
              <ul className="flex flex-wrap gap-1.5">
                {f.occasioni.map((o) => (
                  <li key={o} className="chip !px-2 !py-1 !text-[11px] !font-normal">
                    {tl(o)}
                  </li>
                ))}
              </ul>
            ),
          },
        ],
      },
      {
        titolo: t('confronta.gruppo.piramide'),
        righe: [
          {
            etichetta: t('confronta.riga.noteTesta'),
            render: (f) => <ElencoNote note={f.piramide.testa} comuni={comuni} />,
          },
          {
            etichetta: t('confronta.riga.noteCuore'),
            render: (f) => <ElencoNote note={f.piramide.cuore} comuni={comuni} />,
          },
          {
            etichetta: t('confronta.riga.noteFondo'),
            render: (f) => <ElencoNote note={f.piramide.fondo} comuni={comuni} />,
          },
          {
            etichetta: t('confronta.riga.accordi'),
            render: (f) => {
              const accordi = [...f.accordi_principali].sort((a, b) => b.peso - a.peso).slice(0, 4);
              if (!accordi.length) return '—';
              return (
                <ul className="flex flex-wrap gap-1.5">
                  {accordi.map((a) => (
                    <li
                      key={a.nome}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ink/5 px-2 py-0.5 text-[11.5px] leading-snug text-ink/80"
                    >
                      {tl(a.nome)}
                      <span className="text-[10.5px] font-semibold tabular-nums text-muted">{a.peso}%</span>
                    </li>
                  ))}
                </ul>
              );
            },
          },
        ],
      },
    ],
    [comuni, t, tl],
  );

  const selettore = (
    <SelettoreConfronto
      open={pickerAperto}
      onClose={() => setPickerAperto(false)}
      catalogo={catalogo}
      esclusi={confronto}
      totale={profumi.length}
      onAggiungi={aggiungi}
    />
  );

  /* --------------------------- Stato vuoto --------------------------- */
  if (profumi.length === 0) {
    return (
      <div className="pb-16">
        <section className="wrap pt-8 md:pt-12">
          <div className="max-w-3xl animate-fade-up">
            <p className="eyebrow">{t('confronta.eyebrow')}</p>
            <h1 className="mt-3 font-display text-[2.6rem] font-medium leading-[1.03] tracking-tight text-ink sm:text-5xl">
              {conRilievo(t('confronta.hero.titolo'), '{enfasi}', t('confronta.hero.fragranze'), 'italic text-gilded', 'em')}
            </h1>
            <FiligranaOro className="mt-4" />
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
              {t('confronta.vuoto.descrizione', { min: COMPARE_MIN, max: COMPARE_MAX })}
            </p>
          </div>
        </section>

        <section className="wrap mt-8" aria-label={t('confronta.vuoto.aria')}>
          <EmptyState
            icona={<GitCompare className="h-6 w-6" aria-hidden="true" />}
            titolo={t('confronta.vuoto.titolo')}
            testo={conRilievo(
              t('confronta.vuoto.testo', { min: COMPARE_MIN }),
              '{pulsante}',
              t('nav.confronta'),
              'font-medium text-ink',
            )}
            azione={
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" className="btn-brass" onClick={() => setPickerAperto(true)}>
                  <Plus className="h-4 w-4" aria-hidden="true" /> {t('confronta.vuoto.scegli')}
                </button>
                <a href="#/catalogo" className="btn-outline">
                  {t('confronta.vuoto.sfoglia')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            }
          />

          <div className="mt-10">
            <h2 className="font-display text-2xl font-medium text-ink">{t('confronta.vuoto.popolariTitolo')}</h2>
            <p className="mt-1 text-sm text-muted">{t('confronta.vuoto.popolariTesto')}</p>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {suggeriti.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => aggiungi(f)}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-start transition-all hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-soft"
                  >
                    <span className="block w-14 shrink-0 overflow-hidden rounded-xl">
                      <BottleImage fragranza={f} compatta className="!rounded-xl" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                        {f.brand}
                      </span>
                      <span className="mt-0.5 block truncate font-display text-lg font-medium leading-tight text-ink">
                        {f.nome}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted">
                        {tl(f.famiglia_principale)} · {badgeConcentrazione(f)}
                      </span>
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-raised text-ink transition-colors group-hover:border-brass group-hover:bg-brass group-hover:text-white dark:group-hover:text-[#1c1813]">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
        {selettore}
      </div>
    );
  }

  /* ----------------------------- Confronto ---------------------------- */
  return (
    <div className="pb-16">
      <section className="wrap pt-8 md:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl animate-fade-up">
            <p className="eyebrow">{t('confronta.eyebrow')}</p>
            <h1 className="mt-3 font-display text-[2.6rem] font-medium leading-[1.03] tracking-tight text-ink sm:text-5xl">
              {conRilievo(t('confronta.hero.titolo'), '{enfasi}', t('confronta.hero.fragranze'), 'italic text-gilded', 'em')}
            </h1>
            <FiligranaOro className="mt-4" />
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
              {t('confronta.hero.descrizione', { n: profumi.length, max: COMPARE_MAX })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn-primary"
              onClick={() => setPickerAperto(true)}
              disabled={profumi.length >= COMPARE_MAX}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {profumi.length >= COMPARE_MAX ? t('confronta.completo') : t('confronta.aggiungiProfilo')}
            </button>
            <button type="button" className="btn-outline" onClick={svuota}>
              <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('confronta.svuota')}
            </button>
          </div>
        </div>
      </section>

      <div className="wrap mt-8 space-y-6">
        {profumi.length < COMPARE_MIN ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brass/30 bg-brass/10 px-4 py-3.5">
            <p className="flex items-center gap-2.5 text-sm leading-relaxed text-ink">
              <Info className="h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
              <span>{conRilievo(t('confronta.avviso.unoSolo'), '{n}', profumi.length, 'font-semibold')}</span>
            </p>
            <button type="button" className="btn-brass !py-2 !text-xs" onClick={() => setPickerAperto(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> {t('confronta.avviso.aggiungiSecondo')}
            </button>
          </div>
        ) : null}

        {/* Note comuni */}
        <section
          className="rounded-3xl border border-line bg-surface p-5 sm:p-6"
          aria-label={t('confronta.comuni.aria')}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-display text-xl font-medium text-ink">{t('confronta.comuni.titolo')}</h2>
            <span className="text-xs text-muted">{t('confronta.comuni.sottotitolo')}</span>
          </div>
          {comuni.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {comuni.map((n) => (
                <li
                  key={n}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brass/20 px-3 py-1 text-xs font-medium text-ink ring-1 ring-brass/40"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-brass" aria-hidden="true" />
                  {etichettaNota(n)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-muted">{t('confronta.comuni.nessuna')}</p>
          )}
        </section>

        {/* Tabella */}
        <section className="card overflow-hidden" aria-label={t('confronta.tabella.aria')}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] table-fixed border-collapse text-start align-top text-sm">
              <caption className="sr-only">
                {t('confronta.tabella.caption', { profumi: profumi.map((p) => p.nome).join(', ') })}
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky start-0 z-20 w-[170px] border-b border-e border-line bg-surface px-4 py-4 align-bottom"
                  >
                    <span className="eyebrow">{t('confronta.tabella.profilo')}</span>
                  </th>
                  {profumi.map((f) => (
                    <th key={f.id} scope="col" className="border-b border-line px-4 py-4 align-top font-normal">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => rimuovi(f)}
                          className="icon-btn absolute end-0 top-0 z-10 !h-8 !w-8"
                          aria-label={t('confronta.tabella.rimuoviAria', { nome: f.nome })}
                          title={t('confronta.tabella.rimuoviTitle')}
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <a
                          href={linkProfilo(f)}
                          className="block w-24 sm:w-28"
                          aria-hidden="true"
                          tabIndex={-1}
                        >
                          <BottleImage
                            fragranza={f}
                            compatta
                            className="!rounded-2xl border border-line/70 transition-transform duration-300 hover:scale-[1.02]"
                          />
                        </a>
                        <span className="mt-3 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: f.immagine.colore_accento }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{f.brand}</span>
                        </span>
                        <a
                          href={linkProfilo(f)}
                          className="mt-0.5 block font-display text-xl font-medium leading-tight text-ink transition-colors hover:text-brass"
                        >
                          {f.nome}
                        </a>
                        <span className="mt-2 inline-flex flex-wrap gap-1.5">
                          <span className="badge bg-brass/15 text-brass">{badgeConcentrazione(f)}</span>
                          {f._custom ? <span className="badge bg-sage/15 text-sage">{t('confronta.importato')}</span> : null}
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {gruppi.map((gruppo) => (
                  <Fragment key={gruppo.titolo}>
                    <tr>
                      <th
                        colSpan={profumi.length + 1}
                        scope="colgroup"
                        className="sticky start-0 border-b border-t border-line bg-raised/80 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
                      >
                        {gruppo.titolo}
                      </th>
                    </tr>
                    {gruppo.righe.map((riga) => (
                      <tr key={gruppo.titolo + riga.etichetta}>
                        <th
                          scope="row"
                          className="sticky start-0 z-10 border-b border-e border-line/70 bg-surface px-4 py-3 align-top text-[12px] font-medium leading-snug text-muted"
                        >
                          {riga.etichetta}
                        </th>
                        {profumi.map((f) => (
                          <td
                            key={f.id}
                            className="border-b border-line/70 px-4 py-3 align-top text-[13px] leading-relaxed text-ink/85"
                          >
                            {riga.render(f)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="text-xs leading-relaxed text-muted">
          <strong className="font-medium text-ink">{t('confronta.notaPrezziTitolo')}</strong> {tl(DISCLAIMER_PREZZI)}{' '}
          <strong className="font-medium text-ink">{t('confronta.notaPrestazioniTitolo')}</strong> {tl(DISCLAIMER_RESa)}
        </p>

        {/* Radar stagionale + sintesi */}
        {profumi.length >= 2 ? (
          <>
            <section className="card p-5 sm:p-6" aria-label={t('confronta.radar.aria')}>
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-medium text-ink">{t('confronta.radar.titolo')}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{t('confronta.radar.descrizione')}</p>
              </div>
              <div className="mt-4 grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
                <div className="min-w-0">
                  <CompareRadar profumi={profumi} />
                </div>
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {STAGIONI.map((s) => (
                    <div key={s.value} className="rounded-2xl border border-line bg-raised/50 p-4">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                        {tl(s.label)}
                      </dt>
                      <dd className="mt-2.5 space-y-2">
                        {profumi.map((p, i) => {
                          const valore = p.stagioni[s.value];
                          return (
                            <div key={p.id}>
                              <div className="mb-1 flex items-baseline justify-between gap-2 text-[11.5px]">
                                <span className="truncate font-medium text-ink">{p.nome}</span>
                                <span className="shrink-0 tabular-nums text-muted">{valore}/100</span>
                              </div>
                              <div className="h-1.5 overflow-hidden rounded-full bg-line/70">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${valore}%`,
                                    backgroundColor: COLORI_CONFRONTO[i % COLORI_CONFRONTO.length],
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            <section aria-label={t('confronta.sintesi.titolo')}>
              <h2 className="font-display text-2xl font-medium text-ink">{t('confronta.sintesi.titolo')}</h2>
              <p className="mt-1 text-sm text-muted">{t('confronta.sintesi.intro')}</p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {profumi.map((f, i) => {
                  const s = costruisciSintesi(f, profumi, t, tl);
                  return (
                    <article key={f.id} className="card flex flex-col p-5">
                      <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: COLORI_CONFRONTO[i % COLORI_CONFRONTO.length] }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{f.brand}</span>
                      </div>
                      <h3 className="mt-1 font-display text-xl font-medium leading-tight text-ink">{f.nome}</h3>
                      <dl className="mt-4 flex-1 space-y-4 text-[13px] leading-relaxed">
                        <div>
                          <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-brass">
                            Ideale per
                          </dt>
                          <dd className="mt-1.5">
                            <ul className="space-y-1.5">
                              {s.ideale.map((v) => (
                                <li key={v} className="flex gap-2 text-ink/85">
                                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brass" aria-hidden="true" />
                                  <span>{v}</span>
                                </li>
                              ))}
                            </ul>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-sage">
                            Punti di forza
                          </dt>
                          <dd className="mt-1.5">
                            <ul className="space-y-1.5">
                              {s.punti.map((v) => (
                                <li key={v} className="flex gap-2 text-ink/85">
                                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-sage" aria-hidden="true" />
                                  <span>{v}</span>
                                </li>
                              ))}
                            </ul>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-amber">
                            Da tenere presente
                          </dt>
                          <dd className="mt-1.5">
                            <ul className="space-y-1.5">
                              {s.attenzioni.map((v) => (
                                <li key={v} className="flex gap-2 text-ink/85">
                                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-amber" aria-hidden="true" />
                                  <span>{v}</span>
                                </li>
                              ))}
                            </ul>
                          </dd>
                        </div>
                      </dl>
                      <a
                        href={linkProfilo(f)}
                        className="btn-outline mt-5 w-full !py-2 !text-xs"
                        aria-label={t('confronta.sintesi.schedaAria', { nome: f.nome })}
                      >
                        {t('confronta.sintesi.scheda')} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-surface px-5 py-4">
          <p className="text-sm text-muted">
            Vuoi cambiare selezione? Aggiungi un profumo o svuota il confronto e ricomincia.
          </p>
          <div className="flex flex-wrap gap-2">
            <a href="#/catalogo" className="btn-outline !py-2 !text-xs">
              Vai al catalogo <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button type="button" className="btn-ghost !py-2 !text-xs" onClick={svuota}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Svuota confronto
            </button>
          </div>
        </div>
      </div>
      {selettore}
    </div>
  );
}
