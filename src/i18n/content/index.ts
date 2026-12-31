import type { Lingua } from '../config';
import type { ContenutiLingua } from './tipi';
import en from './en';
import fr from './fr';
import es from './es';
import de from './de';
import pt from './pt';
import ar from './ar';
import ja from './ja';
import zh from './zh';

export const CONTENUTI: Record<Lingua, ContenutiLingua> = {
  it: { frasi: {}, descrizioni: {} },
  en,
  fr,
  es,
  de,
  pt,
  ar,
  ja,
  zh,
};
