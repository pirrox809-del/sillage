export type Lingua = 'it' | 'en' | 'fr' | 'es' | 'de' | 'pt' | 'ar' | 'ja' | 'zh';

export interface LinguaInfo {
  code: Lingua;
  /** Nome della lingua nella lingua stessa (es. "Français"). */
  nativo: string;
  /** Nome in inglese, utile come sottotitolo nel selettore. */
  inglese: string;
  /** Codice BCP 47 per Intl.NumberFormat / Intl.PluralRules. */
  locale: string;
  dir: 'ltr' | 'rtl';
  /** Etichetta compatta per il pulsante del selettore. */
  breve: string;
}

export const LINGUE: LinguaInfo[] = [
  { code: 'it', nativo: 'Italiano', inglese: 'Italian', locale: 'it-IT', dir: 'ltr', breve: 'IT' },
  { code: 'en', nativo: 'English', inglese: 'English', locale: 'en-GB', dir: 'ltr', breve: 'EN' },
  { code: 'fr', nativo: 'Français', inglese: 'French', locale: 'fr-FR', dir: 'ltr', breve: 'FR' },
  { code: 'es', nativo: 'Español', inglese: 'Spanish', locale: 'es-ES', dir: 'ltr', breve: 'ES' },
  { code: 'de', nativo: 'Deutsch', inglese: 'German', locale: 'de-DE', dir: 'ltr', breve: 'DE' },
  { code: 'pt', nativo: 'Português', inglese: 'Portuguese', locale: 'pt-PT', dir: 'ltr', breve: 'PT' },
  { code: 'ar', nativo: 'العربية', inglese: 'Arabic', locale: 'ar-EG-u-nu-latn', dir: 'rtl', breve: 'AR' },
  { code: 'ja', nativo: '日本語', inglese: 'Japanese', locale: 'ja-JP', dir: 'ltr', breve: 'JA' },
  { code: 'zh', nativo: '中文', inglese: 'Chinese', locale: 'zh-CN', dir: 'ltr', breve: 'ZH' },
];

export const LINGUA_DEFAULT: Lingua = 'it';
export const CHIAVE_LINGUA = 'sillage.lingua';

export function infoLingua(code: Lingua): LinguaInfo {
  return LINGUE.find((l) => l.code === code) ?? LINGUE[0]!;
}

export function isLingua(valore: unknown): valore is Lingua {
  return typeof valore === 'string' && LINGUE.some((l) => l.code === valore);
}

/** Legge la lingua salvata in localStorage (accetta sia JSON sia stringa semplice). */
export function linguaSalvata(): Lingua | null {
  try {
    const raw = localStorage.getItem(CHIAVE_LINGUA);
    if (!raw) return null;
    let valore: unknown = raw;
    try {
      valore = JSON.parse(raw);
    } catch {
      /* valore salvato come stringa semplice */
    }
    return isLingua(valore) ? valore : null;
  } catch {
    return null;
  }
}
