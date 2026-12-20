import { applyParagraph, HIDDEN, getChoices } from '../../src/core/game.js';
import { GeneratorError } from './errors.js';

/**
 * Vérifie la structure du livre : numéros uniques, chaque suite existe.
 * @returns {{ paragraphs, byId: Map }}
 */
export const checkBook = (book) => {
  const paragraphs = book.chapters.flatMap((chapter) => chapter.paragraphs);
  if (paragraphs.length === 0) throw new GeneratorError(`${book.title} : le livre est vide.`);

  const byId = new Map();
  for (const paragraph of paragraphs) {
    if (byId.has(paragraph.identifier)) {
      throw new GeneratorError(`${book.title} : paragraphe ${paragraph.identifier} en double.`);
    }
    byId.set(paragraph.identifier, paragraph);
  }

  for (const paragraph of paragraphs) {
    for (const next of paragraph.nextParagraphs) {
      if (!byId.has(next.identifier)) {
        throw new GeneratorError(
          `${book.title} : le paragraphe ${paragraph.identifier} renvoie au ${next.identifier}, qui n'existe pas.`,
        );
      }
    }
  }

  return { paragraphs, byId };
};

/**
 * Objets qu'un lecteur peut posséder : kit de départ et objets à choisir.
 * Une condition qui n'est ni un personnage ni un de ces objets ne sera jamais remplie.
 */
export const checkConditions = (book, paragraphs, characters) => {
  const items = new Set(paragraphs.flatMap((p) => [...(p.addItems ?? []), ...(p.chooseItems ?? [])]));
  for (const paragraph of paragraphs) {
    for (const { identifier, condition } of paragraph.nextParagraphs) {
      if (condition === undefined || condition === HIDDEN) continue;
      if (!characters.includes(condition) && !items.has(condition)) {
        throw new GeneratorError(
          `${book.title} : paragraphe ${paragraph.identifier} → ${identifier} : la condition « ${condition} » ` +
            `n'est ni un personnage ni un objet que le lecteur peut obtenir.`,
        );
      }
    }
  }
};

/**
 * Joue le livre avec les règles de l'application (objets gagnés et perdus, suites filtrées par
 * personnage et par objet), en explorant tous les contenus de sac possibles.
 *
 * Le premier chemin trouvé jusqu'au dernier paragraphe est le plus court.
 *
 * @returns {{ visited: Set<string>, path: string[] | null, states: number }}
 */
export const playBook = (paragraphs, character) => {
  const byId = new Map(paragraphs.map((p) => [p.identifier, p]));
  const last = paragraphs.at(-1).identifier;
  const keyOf = (id, inventory) => `${id}|${[...inventory].sort().join(';')}`;

  const queue = [{ id: paragraphs[0].identifier, inventory: [], parent: null }];
  const seen = new Set([keyOf(queue[0].id, [])]);
  const visited = new Set();
  let finish = null;

  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    const paragraph = byId.get(node.id);
    visited.add(node.id);
    if (node.id === last && !finish) finish = node;

    const inventory = applyParagraph(node.inventory, paragraph);
    for (const choice of getChoices(paragraph, inventory, character)) {
      if (choice.end) continue;

      // Comme l'application : un numéro caché ne ramasse pas d'objet, les autres choix oui
      // (un seul objet = automatique ; plusieurs = le lecteur en choisit un).
      const toChoose = choice.hidden ? [] : (paragraph.chooseItems ?? []);
      const gains = toChoose.length === 0 ? [[]] : toChoose.length === 1 ? [toChoose] : toChoose.map((item) => [item]);

      for (const gain of gains) {
        const next = [...new Set([...inventory, ...gain])];
        const key = keyOf(choice.identifier, next);
        if (seen.has(key)) continue;
        seen.add(key);
        queue.push({ id: choice.identifier, inventory: next, parent: node });
      }
    }
  }

  let path = null;
  if (finish) {
    path = [];
    for (let node = finish; node; node = node.parent) path.unshift(node.id);
  }
  return { visited, path, states: seen.size };
};

/** Suites inaccessibles depuis les paragraphes visités, avec la condition qui les ferme. */
export const explainBlocked = (paragraphs, visited) =>
  paragraphs
    .filter((p) => visited.has(p.identifier))
    .flatMap((p) =>
      p.nextParagraphs
        .filter((next) => !visited.has(next.identifier) && next.condition !== undefined && next.condition !== HIDDEN)
        .map((next) => ({ from: p.identifier, to: next.identifier, condition: next.condition })),
    );
