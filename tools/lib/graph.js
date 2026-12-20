import { GeneratorError } from './errors.js';
import { ERIC, MIMI } from './enhance.js';

/**
 * Parcourt le livre depuis le premier paragraphe, enregistre toutes les arêtes
 * « de → vers » rencontrées et vérifie que chaque suite existe.
 */
export const browseBook = (book) => {
  const paragraphs = book.chapters.flatMap((chapter) => chapter.paragraphs);
  if (paragraphs.length === 0) throw new GeneratorError(`${book.title} : le livre est vide.`);

  const byId = new Map();
  for (const paragraph of paragraphs) {
    if (byId.has(paragraph.identifier)) {
      throw new GeneratorError(`${book.title} : paragraphe ${paragraph.identifier} en double.`);
    }
    byId.set(paragraph.identifier, paragraph);
  }

  const edges = new Map(); // de -> [vers] dans l'ordre de découverte
  const seen = new Set();
  // Parcours en profondeur (récursif : l'ordre de découverte fixe le chemin affiché plus tard).
  const visit = (paragraph) => {
    for (const next of paragraph.nextParagraphs) {
      const target = byId.get(next.identifier);
      if (!target) {
        throw new GeneratorError(
          `${book.title} : le paragraphe ${paragraph.identifier} renvoie au ${next.identifier}, qui n'existe pas.`,
        );
      }
      const key = `${paragraph.identifier}.${next.identifier}`;
      if (!seen.has(key)) {
        seen.add(key);
        if (!edges.has(paragraph.identifier)) edges.set(paragraph.identifier, []);
        edges.get(paragraph.identifier).push(next.identifier);
        visit(target);
      }
    }
  };
  visit(paragraphs[0]);

  return { paragraphs, edges };
};

/** Paragraphes jamais atteints depuis le début (hors le premier). */
export const findOrphans = (paragraphs, edges) => {
  const targets = new Set([...edges.values()].flat());
  const ids = [...new Set(paragraphs.map((p) => p.identifier))];
  return ids.filter((id) => id !== '1' && !targets.has(id));
};

/** Cherche un chemin du début à la fin en ne passant que par les paragraphes de `keep`. */
export const findWay = (edges, keep, start, last) => {
  const walk = (path, current) => {
    for (const to of edges.get(current) ?? []) {
      if (to === last) return [...path, last];
      if (keep.has(to) && !path.includes(to)) {
        const found = walk([...path, to], to);
        if (found) return found;
      }
    }
    return null;
  };
  return walk([start], start);
};

/** Parcours de contrôle : un chemin jusqu'à la fin pour chaque personnage. */
export const solveBook = (paragraphs, edges) => {
  const last = paragraphs.at(-1).identifier;
  const keepFor = (excluded) =>
    new Set(
      paragraphs
        .flatMap((p) => p.nextParagraphs)
        .filter((next) => next.condition !== excluded)
        .map((next) => next.identifier),
    );

  return {
    [MIMI]: findWay(edges, keepFor(ERIC), '1', last),
    [ERIC]: findWay(edges, keepFor(MIMI), '1', last),
  };
};
