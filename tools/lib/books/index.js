import cauchemar from './cauchemar-de-mme-henry.js';
import reflets from './reflets-mortels.js';

/**
 * Livres connus : dossier d'epub (dans tools/data) → titre « Série - Livre » et règles.
 * `rules: null` = livre linéaire (Préambule) : les paragraphes s'enchaînent dans l'ordre.
 *
 * Pour ajouter un livre : déposer ses chapitres dans tools/data/<dossier>/ et l'ajouter ici.
 */
export const BOOKS = [
  { dir: 'week-end-d-enfer-intro.epub', title: "Week-End d'Enfer - Préambule", rules: null },
  { dir: 'week-end-d-enfer-reflets-mortels.epub', title: "Week-End d'Enfer - Reflets mortels", rules: reflets },
  {
    dir: 'week-end-d-enfer-le-cauchemar-de-mme-henry.epub',
    title: "Week-End d'Enfer - Le Cauchemar de Mme Henry",
    rules: cauchemar,
  },
];
