/** Contenuti localizzati del dataset e dei metadati (chiavi = frase canonica italiana). */
export interface ContenutiLingua {
  /** Frase canonica italiana → traduzione (voci, descrizioni metadati, guide, ecc.). */
  frasi: Record<string, string>;
  /** id fragranza → descrizione breve tradotta. */
  descrizioni: Record<string, string>;
}
