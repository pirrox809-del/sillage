import { useEffect, useState } from 'react';

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

/** Minuscolo, senza accenti, spazi compattati: base per confronti e ricerche. */
export function normalizza(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function uniq<T>(list: T[]): T[] {
  return Array.from(new Set(list));
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/* ------------------------------------------------------------------ */
/* Locale attivo (impostato da LanguageProvider)                       */
/* ------------------------------------------------------------------ */

let localeCorrente = 'it-IT';
const formattatori = new Map<string, Intl.NumberFormat>();

/** Imposta il locale BCP 47 usato da euro, numeri e ordinamenti. */
export function impostaLocale(locale: string): void {
  if (locale === localeCorrente) return;
  localeCorrente = locale;
  formattatori.clear();
}

export function getLocale(): string {
  return localeCorrente;
}

function formattatore(chiave: string, opzioni: Intl.NumberFormatOptions): Intl.NumberFormat {
  const id = `${localeCorrente}|${chiave}`;
  let f = formattatori.get(id);
  if (!f) {
    f = new Intl.NumberFormat(localeCorrente, opzioni);
    formattatori.set(id, f);
  }
  return f;
}

/** Confronto testuale consapevole del locale attivo (per ordinamenti alfabetici). */
export function confrontaTesti(a: string, b: string): number {
  return a.localeCompare(b, localeCorrente, { sensitivity: 'base', numeric: true });
}

export function formatEuro(n: number, decimali: 0 | 2 = 0): string {
  if (!Number.isFinite(n)) return '—';
  return decimali === 2
    ? formattatore('eur2', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(n)
    : formattatore('eur0', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(Math.round(n));
}

export function formatNumero(n: number, decimali = 1): string {
  if (!Number.isFinite(n)) return '—';
  return formattatore(`num${decimali}`, {
    minimumFractionDigits: decimali,
    maximumFractionDigits: decimali,
  }).format(n);
}

export function formatAnno(n: number): string {
  return Number.isFinite(n) ? String(n) : '—';
}

/** Debounce di un valore (per la ricerca istantanea). */
export function useDebouncedValue<T>(value: T, delay = 220): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function scrollToTop(smooth = false): void {
  window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
}

export function pluralizza(n: number, singolare: string, plurale: string): string {
  return `${n} ${n === 1 ? singolare : plurale}`;
}

export function initials(testo: string, max = 2): string {
  const parole = testo
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!parole.length) return '?';
  return parole
    .slice(0, max)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

/** Converte un hex in rgb (con fallback elegante). */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!m) return { r: 160, g: 140, b: 110 };
  return { r: parseInt(m[1]!, 16), g: parseInt(m[2]!, 16), b: parseInt(m[3]!, 16) };
}

export function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Hash deterministico per variare forma del flacone. */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}
