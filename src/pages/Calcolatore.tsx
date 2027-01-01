import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Droplets, RotateCcw, Sparkles, Sun, Wind } from 'lucide-react';
import type { Concentrazione, Fragrance, PuntoCorpo } from '../types/fragrance';
import { useApp } from '../store/AppStore';
import {
  badgeConcentrazione,
  CLIMI_SPRUZZI,
  CONTESTI_SPRUZZI,
  descrizionePunti,
  parseRangeSpruzzi,
  type ClimaSpruzzi,
  type ContestoSpruzzi,
} from '../lib/fragrance';
import {
  CONCENTRAZIONI,
  CONCENTRAZIONI_INFO,
  DISCLAIMER_RESa,
  PUNTI_CORPO,
} from '../data/metadati';
import { clamp, cn, confrontaTesti } from '../lib/utils';
import { BodyMap } from '../components/BodyMap';
import { SectionHeading } from '../components/ui';
import { FiligranaOro } from '../components/Ornamenti';
import { useI18n, type Chiave, type I18nContextValue } from '../i18n';

type Pelle = 'secca' | 'normale' | 'grassa';
type Modalita = 'concentrazione' | 'profumo';

const BASE_SPRUZZI: Record<Concentrazione, number> = {
  'Eau Fraîche': 5,
  EDC: 4,
  EDT: 3,
  EDP: 2,
  Parfum: 2,
  Extrait: 1,
  Olio: 1,
  'Body Mist': 6,
};

const ADJ_CONTESTO: Record<ContestoSpruzzi, number> = { ufficio: -1, quotidiano: 0, sera: 1 };
const ADJ_CLIMA: Record<ClimaSpruzzi, number> = { caldo: -1, mite: 0, freddo: 1 };
const ADJ_PELLE: Record<Pelle, number> = { secca: 1, normale: 0, grassa: -1 };

const PELLI: { value: Pelle; label: Chiave; hint: Chiave }[] = [
  { value: 'secca', label: 'calc.pelle.secca', hint: 'calc.pelle.seccaHint' },
  { value: 'normale', label: 'calc.pelle.normale', hint: 'calc.pelle.normaleHint' },
  { value: 'grassa', label: 'calc.pelle.grassa', hint: 'calc.pelle.grassaHint' },
];

const CONTESTI_LABEL: Record<ContestoSpruzzi, { label: Chiave; hint: Chiave }> = {
  ufficio: { label: 'calc.contesto.ufficio', hint: 'calc.contesto.ufficioHint' },
  quotidiano: { label: 'calc.contesto.quotidiano', hint: 'calc.contesto.quotidianoHint' },
  sera: { label: 'calc.contesto.sera', hint: 'calc.contesto.seraHint' },
};

const CLIMI_LABEL: Record<ClimaSpruzzi, { label: Chiave; hint: Chiave; temp: Chiave }> = {
  caldo: { label: 'calc.clima.caldo', hint: 'calc.clima.caldoHint', temp: 'calc.temp.caldo' },
  mite: { label: 'calc.clima.mite', hint: 'calc.clima.miteHint', temp: 'calc.temp.mite' },
  freddo: { label: 'calc.clima.freddo', hint: 'calc.clima.freddoHint', temp: 'calc.temp.freddo' },
};

const PUNTI_BASE: Record<Concentrazione, PuntoCorpo[]> = {
  'Eau Fraîche': ['lati_collo', 'polsi', 'piega_gomito'],
  EDC: ['lati_collo', 'polsi', 'piega_gomito'],
  EDT: ['lati_collo', 'polsi', 'piega_gomito'],
  EDP: ['lati_collo', 'polsi', 'centro_petto'],
  Parfum: ['lati_collo', 'polsi', 'centro_petto'],
  Extrait: ['lati_collo', 'polsi', 'dietro_orecchie'],
  Olio: ['polsi', 'lati_collo', 'piega_gomito'],
  'Body Mist': ['lati_collo', 'polsi', 'piega_gomito', 'caviglie'],
};

interface PianoCalcolato {
  min: number;
  max: number;
  punti: PuntoCorpo[];
  distribuzione: { punto: PuntoCorpo; min: number; max: number; facoltativo: boolean }[];
}

function rangeFormula(conc: Concentrazione, pelle: Pelle, clima: ClimaSpruzzi, contesto: ContestoSpruzzi): { min: number; max: number } {
  const centro = clamp(BASE_SPRUZZI[conc] + ADJ_CLIMA[clima] + ADJ_CONTESTO[contesto] + ADJ_PELLE[pelle], 1, 8);
  return { min: Math.max(1, centro - 1), max: centro };
}

function calcolaPiano(
  modalita: Modalita,
  profumo: Fragrance | null,
  conc: Concentrazione,
  pelle: Pelle,
  clima: ClimaSpruzzi,
  contesto: ContestoSpruzzi,
): PianoCalcolato {
  let min: number;
  let max: number;
  if (modalita === 'profumo' && profumo) {
    const base = parseRangeSpruzzi(profumo.guida_uso.spruzzi[`${contesto}_${clima}`] ?? '2');
    if (pelle === 'secca') {
      min = base.min;
      max = Math.min(8, base.max + 1);
    } else if (pelle === 'grassa') {
      min = Math.max(1, base.min - 1);
      max = Math.max(min, base.max - 1);
    } else {
      min = base.min;
      max = base.max;
    }
  } else {
    const r = rangeFormula(conc, pelle, clima, contesto);
    min = r.min;
    max = r.max;
  }

  const concEff = modalita === 'profumo' && profumo ? profumo.concentrazione : conc;
  let punti: PuntoCorpo[] =
    modalita === 'profumo' && profumo ? [...profumo.guida_uso.punti_consigliati] : [...PUNTI_BASE[concEff]];
  if ((contesto === 'ufficio' || clima === 'caldo') && punti.length > 2) punti = punti.slice(0, 2);
  if (contesto === 'sera' && clima !== 'caldo' && !punti.includes('nuca')) {
    punti = [...punti.slice(0, 3), 'nuca'];
  }
  if (clima === 'caldo' && ['Eau Fraîche', 'EDC', 'EDT', 'Body Mist'].includes(concEff) && !punti.includes('caviglie') && punti.length < 4) {
    punti = [...punti, 'caviglie'];
  }

  const n = Math.max(1, punti.length);
  const distribuzione: PianoCalcolato['distribuzione'] = [];
  punti.forEach((punto, i) => {
    const maxPunto = Math.floor(max / n) + (i < max % n ? 1 : 0);
    const minPunto = Math.floor(min / n) + (i < min % n ? 1 : 0);
    if (maxPunto <= 0) return;
    distribuzione.push({ punto, min: minPunto, max: maxPunto, facoltativo: minPunto === 0 });
  });
  return { min, max, punti: distribuzione.map((d) => d.punto), distribuzione };
}

function consigliPer(
  t: I18nContextValue['t'],
  tl: I18nContextValue['tl'],
  modalita: Modalita,
  profumo: Fragrance | null,
  conc: Concentrazione,
  pelle: Pelle,
  clima: ClimaSpruzzi,
  contesto: ContestoSpruzzi,
): string[] {
  const out: string[] = [];
  if (pelle === 'secca') {
    out.push(t('calc.consiglio.pelleSecca'));
  } else if (pelle === 'grassa') {
    out.push(t('calc.consiglio.pelleGrassa'));
  } else {
    out.push(t('calc.consiglio.pelleNormale'));
  }
  if (clima === 'caldo') {
    out.push(t('calc.consiglio.climaCaldo'));
  } else if (clima === 'freddo') {
    out.push(t('calc.consiglio.climaFreddo'));
  } else {
    out.push(t('calc.consiglio.climaMite'));
  }
  if (contesto === 'ufficio') {
    out.push(t('calc.consiglio.contestoUfficio'));
  } else if (contesto === 'sera') {
    out.push(t('calc.consiglio.contestoSera'));
  } else {
    out.push(t('calc.consiglio.contestoQuotidiano'));
  }
  const concEff = modalita === 'profumo' && profumo ? profumo.concentrazione : conc;
  if (['Extrait', 'Parfum', 'Olio'].includes(concEff)) {
    out.push(t('calc.consiglio.concentrazioneAlta'));
  } else if (['Eau Fraîche', 'EDC', 'Body Mist'].includes(concEff)) {
    out.push(t('calc.consiglio.concentrazioneLeggera'));
  }
  const notaTessuti = modalita === 'profumo' && profumo ? profumo.guida_uso.note_tessuti : '';
  if (notaTessuti) {
    out.push(t('calc.consiglio.tessuti', { nota: tl(notaTessuti) }));
  }
  return out.slice(0, 5);
}

export function Calcolatore() {
  const { catalogo } = useApp();
  const { t, tl, lingua } = useI18n();
  const [modalita, setModalita] = useState<Modalita>('concentrazione');
  const [profumoId, setProfumoId] = useState('');
  const [conc, setConc] = useState<Concentrazione>('EDT');
  const [pelle, setPelle] = useState<Pelle>('normale');
  const [clima, setClima] = useState<ClimaSpruzzi>('mite');
  const [contesto, setContesto] = useState<ContestoSpruzzi>('quotidiano');
  const [puntoSelezionato, setPuntoSelezionato] = useState<PuntoCorpo | null>(null);

  useEffect(() => {
    document.title = t('calc.titoloDocumento');
  }, [t]);

  const profumiOrdinati = useMemo(
    () => [...catalogo].sort((a, b) => confrontaTesti(a.brand, b.brand) || confrontaTesti(a.nome, b.nome)),
    [catalogo, lingua],
  );
  const profumo = useMemo(() => catalogo.find((f) => f.id === profumoId) ?? null, [catalogo, profumoId]);
  const concEff = modalita === 'profumo' && profumo ? profumo.concentrazione : conc;
  const infoConc = CONCENTRAZIONI_INFO[concEff];
  const infoPelle = PELLI.find((p) => p.value === pelle);

  const piano = useMemo(
    () => calcolaPiano(modalita, profumo, conc, pelle, clima, contesto),
    [modalita, profumo, conc, pelle, clima, contesto],
  );
  const consigli = useMemo(
    () => consigliPer(t, tl, modalita, profumo, conc, pelle, clima, contesto),
    [t, tl, modalita, profumo, conc, pelle, clima, contesto],
  );

  const puntoAttivo = puntoSelezionato && piano.punti.includes(puntoSelezionato) ? puntoSelezionato : piano.punti[0] ?? 'lati_collo';

  const scegliProfumo = (id: string) => {
    setProfumoId(id);
    const trovato = catalogo.find((f) => f.id === id);
    if (trovato) {
      setConc(trovato.concentrazione);
      setModalita('profumo');
      setPuntoSelezionato(null);
    } else {
      setModalita('concentrazione');
    }
  };

  const scegliConcentrazione = (c: Concentrazione) => {
    setConc(c);
    setModalita('concentrazione');
    setProfumoId('');
    setPuntoSelezionato(null);
  };

  const reset = () => {
    setModalita('concentrazione');
    setProfumoId('');
    setConc('EDT');
    setPelle('normale');
    setClima('mite');
    setContesto('quotidiano');
    setPuntoSelezionato(null);
  };

  const righeMatrice = CONTESTI_SPRUZZI.map((co) => ({
    contesto: co,
    valori: CLIMI_SPRUZZI.map((cl) => rangeFormula(concEff, 'normale', cl.value, co.value)),
  }));

  return (
    <div className="pb-16">
      {/* HERO */}
      <section className="wrap pt-8 md:pt-12">
        <div className="max-w-3xl animate-fade-up">
          <p className="eyebrow">{t('calc.eyebrow')}</p>
          <h1 className="mt-3 font-display text-[2.6rem] font-medium leading-[1.03] tracking-tight text-ink sm:text-5xl">
            {t('calc.titoloPrima')} <em className="italic text-gilded">{t('calc.titoloEnfasi')}</em>{' '}
            {t('calc.titoloDopo')}
          </h1>
          <FiligranaOro className="mt-4" />
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
            {t('calc.introduzione')}
          </p>
        </div>
      </section>

      <section className="wrap mt-8" aria-label={t('calc.aria.interattivo')}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,390px)_minmax(0,1fr)]">
          {/* PARAMETRI */}
          <div className="card h-fit p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-medium text-ink">{t('calc.parametri')}</h2>
              <button type="button" onClick={reset} className="btn-ghost !px-2.5 !py-2 text-xs text-muted hover:text-ink">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> {t('calc.azzera')}
              </button>
            </div>

            {/* Profumo */}
            <div className="mt-5">
              <label htmlFor="calc-profumo" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {t('calc.profumo.etichetta')}
              </label>
              <select
                id="calc-profumo"
                value={profumoId}
                onChange={(e) => scegliProfumo(e.target.value)}
                className="input mt-2 !rounded-2xl"
              >
                <option value="">{t('calc.profumo.nessuno')}</option>
                {profumiOrdinati.map((f) => (
                  <option key={f.id} value={f.id}>
                    {t('calc.profumo.opzione', {
                      brand: f.brand,
                      nome: f.nome,
                      concentrazione: badgeConcentrazione(f),
                    })}
                  </option>
                ))}
              </select>
              {profumo ? (
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-brass/30 bg-brass/10 px-3 py-2 text-xs text-ink/85">
                  <span>
                    {t('calc.profumo.usoPrima')} <strong className="font-semibold">{profumo.nome}</strong>{' '}
                    {t('calc.profumo.usoDopo', { concentrazione: badgeConcentrazione(profumo) })}
                  </span>
                  <a href={`#/profumo/${encodeURIComponent(profumo.id)}`} className="inline-flex shrink-0 items-center gap-1 font-semibold text-brass hover:underline">
                    {t('calc.profumo.scheda')} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                  {t('calc.profumo.senzaNota')}
                </p>
              )}
            </div>

            {/* Concentrazione */}
            <fieldset className="mt-5">
              <legend className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {t('calc.concentrazione.legenda')}
              </legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {CONCENTRAZIONI.map((c) => {
                  const attiva = concEff === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={attiva}
                      onClick={() => scegliConcentrazione(c)}
                      className={cn('chip-button !py-2', attiva && 'chip-active')}
                    >
                      {tl(CONCENTRAZIONI_INFO[c].badge)}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                {t('calc.concentrazione.info', {
                  nome: tl(infoConc.nome),
                  oli: tl(infoConc.oli),
                  durata: tl(infoConc.durata),
                  scia: tl(infoConc.scia).toLowerCase(),
                })}
              </p>
            </fieldset>

            {/* Pelle */}
            <fieldset className="mt-5">
              <legend className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {t('calc.pelle.legenda')}
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                {PELLI.map((p) => {
                  const attiva = pelle === p.value;
                  return (
                    <button
                      key={p.value}
                      type="button"
                      aria-pressed={attiva}
                      onClick={() => setPelle(p.value)}
                      title={t(p.hint)}
                      className={cn(
                        'rounded-2xl border px-3 py-2.5 text-start text-xs font-semibold transition-all',
                        attiva
                          ? 'border-ink bg-ink text-paper shadow-soft'
                          : 'border-line bg-raised/70 text-ink hover:border-brass/60 hover:bg-brass/10',
                      )}
                    >
                      {t(p.label)}
                      <span className={cn('mt-0.5 block text-[10px] font-normal leading-snug', attiva ? 'text-paper/70' : 'text-muted')}>
                        {t(p.hint)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Clima */}
            <fieldset className="mt-5">
              <legend className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t('calc.clima.legenda')}</legend>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {CLIMI_SPRUZZI.map((cl) => {
                  const attivo = clima === cl.value;
                  return (
                    <button
                      key={cl.value}
                      type="button"
                      aria-pressed={attivo}
                      onClick={() => setClima(cl.value)}
                      title={t(CLIMI_LABEL[cl.value].hint)}
                      className={cn(
                        'rounded-2xl border px-2 py-2.5 text-center text-xs font-semibold transition-all',
                        attivo
                          ? 'border-ink bg-ink text-paper shadow-soft'
                          : 'border-line bg-raised/70 text-ink hover:border-brass/60 hover:bg-brass/10',
                      )}
                    >
                      {t(CLIMI_LABEL[cl.value].label)}
                      <span className={cn('mt-0.5 block text-[10px] font-normal leading-tight', attivo ? 'text-paper/70' : 'text-muted')}>
                        {t(CLIMI_LABEL[cl.value].temp)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Contesto */}
            <fieldset className="mt-5">
              <legend className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t('calc.contesto.legenda')}</legend>
              <div className="mt-2 grid grid-cols-1 gap-1.5">
                {CONTESTI_SPRUZZI.map((co) => {
                  const attivo = contesto === co.value;
                  return (
                    <button
                      key={co.value}
                      type="button"
                      aria-pressed={attivo}
                      onClick={() => setContesto(co.value)}
                      className={cn(
                        'flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-start transition-all',
                        attivo
                          ? 'border-ink bg-ink text-paper shadow-soft'
                          : 'border-line bg-raised/70 text-ink hover:border-brass/60 hover:bg-brass/10',
                      )}
                    >
                      <span>
                        <span className="block text-xs font-semibold">{t(CONTESTI_LABEL[co.value].label)}</span>
                        <span className={cn('mt-0.5 block text-[11px]', attivo ? 'text-paper/70' : 'text-muted')}>
                          {t(CONTESTI_LABEL[co.value].hint)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* RISULTATO */}
          <div className="min-w-0 space-y-5">
            <div className="card-raised overflow-hidden">
              <div className="relative overflow-hidden bg-ink px-5 py-6 text-paper sm:px-7 sm:py-7">
                <div
                  className="pointer-events-none absolute -end-16 -top-20 h-64 w-64 rounded-full"
                  style={{ background: 'radial-gradient(closest-side, rgb(var(--c-brass) / 0.3), transparent)' }}
                  aria-hidden="true"
                />
                <div className="relative flex flex-wrap items-end justify-between gap-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-paper/60">{t('calc.risultato.doseConsigliata')}</p>
                    <p className="mt-2 font-display text-6xl font-medium leading-none sm:text-7xl">
                      {piano.min === piano.max ? piano.max : `${piano.min}–${piano.max}`}
                    </p>
                    <p className="mt-2 text-sm text-paper/75">
                      {t('calc.risultato.sintesi', {
                        spruzzi: t('calc.risultato.spruzzo', { n: piano.max }),
                        contesto: t(CONTESTI_LABEL[contesto].label),
                        clima: t(CLIMI_LABEL[clima].label).toLowerCase(),
                      })}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="badge border border-paper/20 bg-paper/10 text-paper">{tl(infoConc.badge)}</span>
                    <span className="badge border border-paper/20 bg-paper/10 text-paper">
                      {t('calc.risultato.pelle', {
                        pelle: t(infoPelle?.label ?? 'calc.pelle.normale').toLowerCase(),
                      })}
                    </span>
                    {modalita === 'profumo' && profumo ? (
                      <span className="badge bg-brass text-white dark:text-[#1c1813]">
                        {t('calc.risultato.scheda', { nome: profumo.nome })}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,230px)_minmax(0,1fr)]">
                {/* Body map */}
                <div className="rounded-3xl border border-line bg-raised/50 p-4">
                  <p className="text-center font-display text-lg font-medium text-ink">{t('calc.bodymap.titolo')}</p>
                  <BodyMap
                    className="mx-auto mt-2 max-w-[175px]"
                    punti={piano.punti}
                    selezionato={puntoAttivo}
                    onSeleziona={setPuntoSelezionato}
                    descrizione={t('calc.bodymap.descrizione', { punti: descrizionePunti(piano.punti) })}
                  />
                  <div className="mt-3 rounded-2xl border border-line bg-surface px-3.5 py-3" aria-live="polite">
                    <p className="text-xs font-semibold text-ink">{tl(PUNTI_CORPO[puntoAttivo].label)}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-muted">{tl(PUNTI_CORPO[puntoAttivo].descrizione)}</p>
                  </div>
                </div>

                {/* Distribuzione + consigli */}
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-medium text-ink">{t('calc.distribuzione.titolo')}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {piano.min === piano.max
                      ? t('calc.distribuzione.ripartizioneSingola', { n: piano.max })
                      : t('calc.distribuzione.ripartizioneIntervallo', { min: piano.min, max: piano.max, n: piano.max })}
                  </p>
                  <ul className="mt-3.5 space-y-2">
                    {piano.distribuzione.map((d) => (
                      <li
                        key={d.punto}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-raised/60 px-4 py-3"
                      >
                        <span className="flex items-center gap-2.5 text-sm">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass/15 text-[11px] font-semibold text-brass">
                            {d.facoltativo ? '+' : d.max}
                          </span>
                          <span>
                            <span className="block font-medium text-ink">{tl(PUNTI_CORPO[d.punto].label)}</span>
                            <span className="block text-[11px] text-muted">{tl(PUNTI_CORPO[d.punto].zona)}</span>
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full border border-brass/30 bg-brass/10 px-2.5 py-1 text-[11px] font-semibold text-ink">
                          {d.facoltativo
                            ? t('calc.distribuzione.facoltativo', { n: d.max })
                            : d.min === d.max
                              ? t('calc.spruzziConNumero', { n: d.max })
                              : t('calc.spruzziIntervallo', { min: d.min, max: d.max, n: d.max })}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <h2 className="mt-6 font-display text-xl font-medium text-ink">{t('calc.consigli.titolo')}</h2>
                  <ul className="mt-3 space-y-2.5">
                    {consigli.map((c) => (
                      <li key={c} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink/85">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 rounded-2xl border border-line bg-raised/50 p-4 sm:p-5">
                    <p className="eyebrow">{t('calc.risultato.schedaConcentrazione')}</p>
                    <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <h3 className="font-display text-lg font-medium text-ink">{tl(infoConc.nome)}</h3>
                      <p className="text-[11.5px] tabular-nums text-muted">
                        {tl(infoConc.oli)} · {tl(infoConc.durata)} · {tl(infoConc.scia)}
                      </p>
                    </div>
                    <p className="mt-2 border-t border-line/70 pt-2 text-[12.5px] leading-relaxed text-ink/80">
                      {tl(infoConc.nota)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-line bg-surface/60 px-5 py-3.5 text-[11px] leading-relaxed text-muted sm:px-7">
                {tl(DISCLAIMER_RESa)}
              </div>
            </div>

            {/* MATRICE RAPIDA */}
            <div className="card p-5 sm:p-6">
              <SectionHeading
                eyebrow={t('calc.matrice.eyebrow', { concentrazione: tl(infoConc.badge) })}
                titolo={t('calc.matrice.titolo')}
                sottotitolo={t('calc.matrice.sottotitolo')}
                className="!mb-4"
              />
              <div className="overflow-x-auto rounded-2xl border border-line bg-raised/50">
                <table className="editorial-table min-w-[420px]">
                  <caption className="sr-only">
                    {t('calc.matrice.caption', { concentrazione: tl(infoConc.badge) })}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">{t('calc.matrice.colContesto')}</th>
                      {CLIMI_SPRUZZI.map((cl) => (
                        <th key={cl.value} scope="col" className="text-center">
                          {t(CLIMI_LABEL[cl.value].label)}{' '}
                          <span className="font-normal normal-case tracking-normal">({t(CLIMI_LABEL[cl.value].temp)})</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {righeMatrice.map((riga) => (
                      <tr key={riga.contesto.value}>
                        <th scope="row" className="!border-b !border-line/70 !px-3 !py-3 !text-xs !normal-case !tracking-normal !text-ink">
                          {t(CONTESTI_LABEL[riga.contesto.value].label)}
                        </th>
                        {riga.valori.map((v, i) => {
                          const cl = CLIMI_SPRUZZI[i]!;
                          const attiva = contesto === riga.contesto.value && clima === cl.value;
                          return (
                            <td key={cl.value} className="!p-1.5 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  setContesto(riga.contesto.value);
                                  setClima(cl.value);
                                }}
                                aria-pressed={attiva}
                                aria-label={t('calc.matrice.ariaCella', {
                                  contesto: t(CONTESTI_LABEL[riga.contesto.value].label),
                                  clima: t(CLIMI_LABEL[cl.value].label),
                                  dose:
                                    v.min === v.max
                                      ? t('calc.spruzziConNumero', { n: v.max })
                                      : t('calc.spruzziIntervallo', { min: v.min, max: v.max, n: v.max }),
                                })}
                                className={cn(
                                  'w-full min-w-[76px] rounded-xl border px-2 py-2 text-sm font-semibold tabular-nums transition-all',
                                  attiva
                                    ? 'border-ink bg-ink text-paper shadow-soft'
                                    : 'border-line bg-raised/70 text-ink hover:border-brass/60 hover:bg-brass/10',
                                )}
                              >
                                {v.min === v.max ? v.max : `${v.min}–${v.max}`}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-muted">
                {t('calc.matrice.nota')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COME FUNZIONA */}
      <section className="wrap mt-12" aria-labelledby="titolo-come-funziona">
        <SectionHeading
          id="titolo-come-funziona"
          eyebrow={t('calc.metodo.eyebrow')}
          titolo={t('calc.metodo.titolo')}
          sottotitolo={t('calc.metodo.sottotitolo')}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icona: <Droplets className="h-5 w-5" aria-hidden="true" />,
              titolo: t('calc.metodo.concentrazione.titolo'),
              testo: t('calc.metodo.concentrazione.testo'),
            },
            {
              icona: <Sun className="h-5 w-5" aria-hidden="true" />,
              titolo: t('calc.metodo.clima.titolo'),
              testo: t('calc.metodo.clima.testo'),
            },
            {
              icona: <Wind className="h-5 w-5" aria-hidden="true" />,
              titolo: t('calc.metodo.contesto.titolo'),
              testo: t('calc.metodo.contesto.testo'),
            },
            {
              icona: <Sparkles className="h-5 w-5" aria-hidden="true" />,
              titolo: t('calc.metodo.pelle.titolo'),
              testo: t('calc.metodo.pelle.testo'),
            },
          ].map((card) => (
            <div key={card.titolo} className="card p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brass/15 text-brass">
                {card.icona}
              </span>
              <h3 className="mt-4 font-display text-xl font-medium text-ink">{card.titolo}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{card.testo}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 rounded-2xl border border-line bg-surface/80 px-4 py-3.5 text-xs leading-relaxed text-muted">
          <strong className="font-semibold text-ink">{t('calc.notaBene')}</strong> {tl(DISCLAIMER_RESa)}{' '}
          {t('calc.notaFinale')}
        </p>
      </section>
    </div>
  );
}
