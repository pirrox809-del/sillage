import { useMemo } from 'react';
import type { Fragrance } from '../types/fragrance';
import { DISCLAIMER_PREZZI } from '../data/metadati';
import { prezzoPartenza, prezzoPieno } from '../lib/fragrance';
import { useI18n } from '../i18n';
import { ReceiptPrinter, type ReceiptItem, type ReceiptLabels } from './ui/receipt-printer';

/** Oltre questa soglia gli altri profumi si sommano in un'unica voce. */
const MAX_VOCI = 8;
/** Scelte di extra facoltativo: nessuno, 5%, 10%, 15%. */
const EXTRA = [0, 0.05, 0.1, 0.15];

const euro = (v: number) => Math.round(v * 100) / 100;

/** Prezzo di partenza retail; se manca, ripiega sul prezzo medio del formato pieno. */
function prezzoVoce(f: Fragrance): number {
  const partenza = prezzoPartenza(f);
  return partenza > 0 ? euro(partenza) : euro(prezzoPieno(f));
}

interface ScontrinoWishlistProps {
  wishlist: Fragrance[];
}

/**
 * Scontrino della wishlist: elenca i profumi da comprare (i più costosi per primi,
 * fino a 8 voci) con prezzi di partenza retail, subtotale e extra facoltativo.
 */
export function ScontrinoWishlist({ wishlist }: ScontrinoWishlistProps) {
  const { t, tl, info } = useI18n();

  const items = useMemo<ReceiptItem[]>(() => {
    const ordinate = [...wishlist].sort((a, b) => prezzoVoce(b) - prezzoVoce(a));
    const voci: ReceiptItem[] = ordinate.slice(0, MAX_VOCI).map((f) => ({
      name: `${f.brand} · ${f.nome}`,
      price: prezzoVoce(f),
    }));
    const resto = ordinate.slice(MAX_VOCI);
    if (resto.length) {
      voci.push({
        name: t('coll.scontrinoAltri', { n: resto.length }),
        price: euro(resto.reduce((somma, f) => somma + prezzoVoce(f), 0)),
      });
    }
    return voci;
  }, [wishlist, t]);

  const numeroOrdine = useMemo(() => {
    let h = 7;
    for (const f of wishlist) {
      for (let i = 0; i < f.id.length; i++) h = (h * 31 + f.id.charCodeAt(i)) % 9000;
    }
    return String(1000 + h);
  }, [wishlist]);

  const dataStampa = useMemo(
    () =>
      new Intl.DateTimeFormat(info.locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date()),
    [info.locale],
  );

  const labels = useMemo<ReceiptLabels>(
    () => ({
      total: t('ricevuta.totale'),
      subtotal: t('ricevuta.subtotale'),
      tax: t('ricevuta.tassa'),
      tip: t('ricevuta.extra'),
      tipGroup: t('ricevuta.extraGruppo'),
      tipNone: t('ricevuta.nessuno'),
      order: t('ricevuta.ordine'),
      receiptAria: t('ricevuta.aria'),
      actionIdle: t('ricevuta.azione.stampa'),
      actionPrinting: t('ricevuta.azione.stampaInCorso'),
      actionPrinted: t('ricevuta.azione.strappa'),
      actionTorn: t('ricevuta.azione.nuovo'),
      actionLeaving: t('ricevuta.azione.nuovo'),
      statusIdle: t('ricevuta.stato.pronto'),
      statusPrinting: t('ricevuta.stato.stampa'),
      statusPrinted: t('ricevuta.stato.strappa'),
      statusTorn: t('ricevuta.stato.grazie'),
      statusLeaving: t('ricevuta.stato.pronto'),
    }),
    [t],
  );

  return (
    <section
      aria-labelledby="titolo-scontrino-wishlist"
      className="relative rounded-3xl border border-line bg-surface"
    >
      {/* L'alone decorativo resta dentro il bordo; la carta può invece uscire trascinandola. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
        <div
          className="absolute -end-20 -top-24 h-72 w-72 rounded-full"
          style={{ background: 'radial-gradient(closest-side, rgb(var(--c-brass) / 0.1), transparent)' }}
        />
      </div>
      <div className="relative grid grid-cols-1 gap-8 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-center lg:gap-10">
        <div className="min-w-0">
          <p className="eyebrow">{t('coll.scontrinoEyebrow')}</p>
          <h2
            id="titolo-scontrino-wishlist"
            className="mt-1 font-display text-2xl font-medium leading-tight text-ink sm:text-3xl"
          >
            {t('coll.scontrinoTitolo')}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{t('coll.scontrinoDesc')}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            <li className="badge bg-brass/10 text-brass">{t('coll.scontrinoChipPrezzi')}</li>
            <li className="badge bg-sage/10 text-sage">{t('coll.scontrinoChipExtra')}</li>
          </ul>
          <p className="mt-4 max-w-xl text-[11px] leading-relaxed text-muted">{tl(DISCLAIMER_PREZZI)}</p>
        </div>
        <div className="flex justify-center lg:justify-end">
          <ReceiptPrinter
            store="Sillage"
            address={t('brand.sottotitolo')}
            date={dataStampa}
            orderNumber={numeroOrdine}
            table={t('coll.tabWishlist')}
            message={t('coll.scontrinoMessaggio')}
            items={items}
            taxRate={0}
            tips={EXTRA}
            defaultTip={0}
            currency="EUR"
            locale={info.locale}
            labels={labels}
            autoPrint
          />
        </div>
      </div>
    </section>
  );
}
