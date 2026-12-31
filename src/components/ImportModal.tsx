import { useCallback, useId, useRef, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  Info,
  Plus,
  RotateCcw,
  Upload,
} from 'lucide-react';
import type { RisultatoImport } from '../lib/importer';
import { importaDaTesto, modelloCSV, scaricaFile } from '../lib/importer';
import { useApp } from '../store/AppStore';
import { CONCENTRAZIONI, FAMIGLIE } from '../data/metadati';
import { useI18n, type Chiave } from '../i18n';
import { cn } from '../lib/utils';
import { Modal } from './ui';

type Formato = 'auto' | 'json' | 'csv';

const FORMATI: { value: Formato; chiave: Chiave }[] = [
  { value: 'auto', chiave: 'importModal.formatoAuto' },
  { value: 'json', chiave: 'importModal.formatoJson' },
  { value: 'csv', chiave: 'importModal.formatoCsv' },
];

const LIMITE_BYTE = 2 * 1024 * 1024;

/** Trasforma i segmenti tra apici inversi (`...`) in elementi <code>. */
function conCodici(testo: string): ReactNode[] {
  return testo.split(/`([^`]+)`/g).map((parte, i) =>
    i % 2 === 1 ? (
      <code key={i} className="rounded bg-ink/5 px-1">
        {parte}
      </code>
    ) : (
      parte
    ),
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ImportModal({ open, onClose }: Props) {
  const { catalogo, aggiungiCustom, notify } = useApp();
  const { t, tl } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const textareaId = useId();

  const [testo, setTesto] = useState('');
  const [formato, setFormato] = useState<Formato>('auto');
  const [nomeFile, setNomeFile] = useState('');
  const [trascinando, setTrascinando] = useState(false);
  const [erroreFile, setErroreFile] = useState('');
  const [errore, setErrore] = useState('');
  const [analisi, setAnalisi] = useState<RisultatoImport | null>(null);

  const azzera = useCallback(() => {
    setTesto('');
    setFormato('auto');
    setNomeFile('');
    setTrascinando(false);
    setErroreFile('');
    setErrore('');
    setAnalisi(null);
  }, []);

  const chiudi = useCallback(() => {
    azzera();
    onClose();
  }, [azzera, onClose]);

  const leggiFile = async (file: File) => {
    setErroreFile('');
    if (file.size > LIMITE_BYTE) {
      setErroreFile(t('importModal.erroreFileGrande'));
      return;
    }
    try {
      const contenuto = await file.text();
      if (!contenuto.trim()) {
        setErroreFile(t('importModal.erroreFileVuoto'));
        return;
      }
      setTesto(contenuto);
      setNomeFile(file.name);
      setAnalisi(null);
      setErrore('');
    } catch {
      setErroreFile(t('importModal.erroreFileLettura'));
    }
  };

  const analizza = () => {
    setErrore('');
    try {
      const risultato = importaDaTesto(testo, formato, catalogo, { rinominaDuplicati: true });
      setAnalisi(risultato);
    } catch (err) {
      setAnalisi(null);
      setErrore(err instanceof Error ? err.message : t('importModal.erroreContenutoIllegibile'));
    }
  };

  const conferma = () => {
    if (!analisi || analisi.profumi.length === 0) return;
    const esito = aggiungiCustom(analisi.profumi);
    notify(t('importModal.toastImportati', { n: esito.aggiunti }));
    if (esito.ignorati > 0) {
      notify(t('importModal.toastIgnorati', { n: esito.ignorati }));
    }
    chiudi();
  };

  const scaricaModello = () => {
    scaricaFile('sillage-modello-import.csv', modelloCSV(), 'text/csv');
    notify(t('importModal.toastModelloScaricato'));
  };

  const pronti = analisi?.profumi.length ?? 0;
  const puoAnalizzare = testo.trim().length > 0 && !trascinando;

  return (
    <Modal
      open={open}
      onClose={chiudi}
      titolo={t('importModal.titolo')}
      descrizione={t('importModal.descrizione')}
      larghezza="lg"
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={chiudi}>
            {t('importModal.annulla')}
          </button>
          <button type="button" className="btn-brass" onClick={conferma} disabled={pronti === 0}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {pronti > 0 ? t('importModal.importaN', { n: pronti }) : t('importModal.importa')}
          </button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Caricamento file */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setTrascinando(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setTrascinando(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setTrascinando(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void leggiFile(file);
          }}
          className={cn(
            'flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-5 py-6 text-center transition-colors duration-200',
            trascinando ? 'border-brass bg-brass/10' : 'border-line bg-raised/50',
          )}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brass/10 text-brass">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-medium text-ink">
            {nomeFile ? t('importModal.fileCaricato', { nome: nomeFile }) : t('importModal.trascinaFile')}
          </p>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">{t('importModal.limiteInfo')}</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button type="button" className="btn-outline !py-2 !text-xs" onClick={() => inputRef.current?.click()}>
              <FileText className="h-3.5 w-3.5" aria-hidden="true" /> {t('importModal.scegliFile')}
            </button>
            <button type="button" className="btn-outline !py-2 !text-xs" onClick={scaricaModello}>
              <Download className="h-3.5 w-3.5" aria-hidden="true" /> {t('importModal.scaricaModello')}
            </button>
          </div>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept=".csv,.json,text/csv,application/json,text/plain"
            className="sr-only"
            aria-label={t('importModal.scegliFileAria')}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void leggiFile(file);
              e.target.value = '';
            }}
          />
        </div>

        {erroreFile ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-wine/30 bg-wine/10 px-3.5 py-2.5 text-xs leading-relaxed text-wine"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{erroreFile}</span>
          </p>
        ) : null}

        {/* Testo + formato */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={textareaId} className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {t('importModal.incollaEtichetta')}
            </label>
            <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label={t('importModal.formatoAria')}>
              {FORMATI.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  role="radio"
                  aria-checked={formato === f.value}
                  onClick={() => {
                    setFormato(f.value);
                    setAnalisi(null);
                    setErrore('');
                  }}
                  className={cn('chip !px-2.5 !py-1 !text-[11px]', formato === f.value ? 'chip-active' : 'chip-button')}
                >
                  {t(f.chiave)}
                </button>
              ))}
            </div>
          </div>
          <textarea
            id={textareaId}
            value={testo}
            onChange={(e) => {
              setTesto(e.target.value);
              setNomeFile('');
              setAnalisi(null);
              setErrore('');
              setErroreFile('');
            }}
            rows={7}
            spellCheck={false}
            placeholder={t('importModal.placeholderEsempio')}
            className="input mt-2 resize-y font-mono !text-[12px] leading-relaxed"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" className="btn-primary !py-2 !text-xs" onClick={analizza} disabled={!puoAnalizzare}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> {t('importModal.analizza')}
            </button>
            {testo ? (
              <button type="button" className="btn-ghost !py-2 !text-xs text-muted" onClick={azzera}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> {t('importModal.svuota')}
              </button>
            ) : null}
          </div>
        </div>

        {errore ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-wine/30 bg-wine/10 px-3.5 py-3 text-[13px] leading-relaxed text-wine"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errore}</span>
          </p>
        ) : null}

        {/* Anteprima */}
        {analisi ? (
          <div className="animate-fade-up space-y-4" aria-live="polite">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl border border-sage/30 bg-sage/10 px-3 py-2.5 text-center">
                <p className="font-display text-2xl font-medium leading-none text-sage">{analisi.profumi.length}</p>
                <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">{t('importModal.pronti')}</p>
              </div>
              <div className="rounded-2xl border border-wine/30 bg-wine/10 px-3 py-2.5 text-center">
                <p className="font-display text-2xl font-medium leading-none text-wine">{analisi.errori.length}</p>
                <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">{t('importModal.errori')}</p>
              </div>
              <div className="rounded-2xl border border-amber/30 bg-amber/10 px-3 py-2.5 text-center">
                <p className="font-display text-2xl font-medium leading-none text-amber">{analisi.avvisi.length}</p>
                <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">{t('importModal.avvisi')}</p>
              </div>
            </div>

            {analisi.profumi.length > 0 ? (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  {t('importModal.prontiLista')}
                </p>
                <ul className="mt-2 max-h-56 space-y-2 overflow-y-auto pe-1">
                  {analisi.profumi.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-raised/70 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">{p.nome}</p>
                        <p className="truncate text-xs text-muted">
                          {p.brand} · {tl(p.famiglia_principale)} · {p.concentrazione} · {tl(p.fascia_prezzo)}
                        </p>
                      </div>
                      <code className="hidden max-w-[180px] shrink-0 truncate rounded-md bg-ink/5 px-1.5 py-0.5 text-[10.5px] text-muted sm:block">
                        {p.id}
                      </code>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="rounded-2xl border border-line bg-raised/60 px-3.5 py-3 text-xs leading-relaxed text-muted">
                {t('importModal.nessunValido')}
              </p>
            )}

            {analisi.errori.length > 0 ? (
              <div className="rounded-2xl border border-wine/30 bg-wine/5 p-3.5">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-wine">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> {t('importModal.erroriTitolo', { n: analisi.errori.length })}
                </p>
                <ul className="mt-2 max-h-36 space-y-1 overflow-y-auto pe-1 text-xs leading-relaxed text-ink/80">
                  {analisi.errori.map((e, i) => (
                    <li key={`${i}-${e}`} className="flex gap-2">
                      <span aria-hidden="true" className="text-wine">•</span>
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {analisi.avvisi.length > 0 ? (
              <div className="rounded-2xl border border-amber/30 bg-amber/5 p-3.5">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber">
                  <Info className="h-3.5 w-3.5" aria-hidden="true" /> {t('importModal.avvisiTitolo', { n: analisi.avvisi.length })}
                </p>
                <ul className="mt-2 max-h-36 space-y-1 overflow-y-auto pe-1 text-xs leading-relaxed text-ink/80">
                  {analisi.avvisi.map((a, i) => (
                    <li key={`${i}-${a}`} className="flex gap-2">
                      <span aria-hidden="true" className="text-amber">•</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {analisi.errori.length > 0 && analisi.profumi.length > 0 ? (
              <p className="text-xs leading-relaxed text-muted">
                {t('importModal.riepilogo', { n: analisi.profumi.length })}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Guida al formato */}
        <details className="rounded-2xl border border-line bg-raised/50 px-4 py-3 text-xs leading-relaxed text-muted">
          <summary className="cursor-pointer select-none font-medium text-ink">
            {t('importModal.guidaTitolo')}
          </summary>
          <div className="mt-3 space-y-3">
            <p>
              <strong className="font-semibold text-ink">{t('importModal.guidaJsonTitolo')}</strong>{' '}
              {conCodici(t('importModal.guidaJson'))}
            </p>
            <p>
              <strong className="font-semibold text-ink">{t('importModal.guidaCsvTitolo')}</strong>{' '}
              {conCodici(
                t('importModal.guidaCsv', {
                  famiglie: FAMIGLIE.join(', '),
                  concentrazioni: CONCENTRAZIONI.join(', '),
                }),
              )}
            </p>
          </div>
        </details>
      </div>
    </Modal>
  );
}
