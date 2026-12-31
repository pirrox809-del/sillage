import raw from './fragrances.json';
import type { Fragrance } from '../types/fragrance';

/**
 * Dataset iniziale (374 referenze reali, generato da scripts/genera-dataset.mjs).
 * Il file JSON è separato dalla UI: puoi sostituirlo o ampliarlo con
 * `npm run importa` oppure importando CSV/JSON dall'interfaccia.
 */
export const CATALOGO_BASE = raw as unknown as Fragrance[];
