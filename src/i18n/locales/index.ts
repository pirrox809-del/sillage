import type { Lingua } from '../config';
import type { Chiavi } from './it';
import en from './en';
import fr from './fr';
import es from './es';
import de from './de';
import pt from './pt';
import ar from './ar';
import ja from './ja';
import zh from './zh';

export const ALTRE_LINGUE: Record<Exclude<Lingua, 'it'>, Partial<Record<Chiavi, string>>> = {
  en,
  fr,
  es,
  de,
  pt,
  ar,
  ja,
  zh,
};
