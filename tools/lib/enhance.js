import { GeneratorError } from './errors.js';
import { createNext } from './model.js';

export const MIMI = 'Mimi Merlin';
export const ERIC = 'Eric Brian';
export const HIDDEN = 'hidden';

const isInteger = (text) => /^[+-]?\d+$/.test(text);

const findComputerRule = (rules, allLines) =>
  rules.computer?.find(({ match }) => allLines.includes(match));

/**
 * Déduit des textes d'un paragraphe ses suites (« va au 53 »), ses objets et sa mort,
 * grâce aux règles propres au livre (voir lib/books/).
 *
 * @param rules règles du livre
 * @param paragraph paragraphe en cours (modifié)
 * @param {string[]} lines lignes de texte du paragraphe, légendes d'images comprises
 * @param log { log, warn }
 */
export const enhanceParagraph = (rules, paragraph, lines, log) => {
  const where = `paragraphe ${paragraph.identifier}`;
  const nexts = [];
  const allLines = lines.join(' ');

  const parts = allLines.toLowerCase().split(/[ .,]/);
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];

    if (part === 'au' || part === 'va') {
      const nextPart = parts[i + 1];
      if (nextPart === undefined) {
        throw new GeneratorError(`${where} : le texte se termine par « ${part} » : ${allLines}`);
      }

      if (isInteger(nextPart)) {
        const next = Number.parseInt(nextPart, 10);
        const character = parts[i - 3];
        if (character === 'mimi') {
          nexts.push(createNext(next, MIMI));
        } else if (character === 'éric') {
          nexts.push(createNext(next, ERIC));
        } else if (allLines.includes('possèdes')) {
          handleOwns(rules, paragraph, next, nexts, log);
        } else {
          nexts.push(createNext(next));
        }
      }
    }

    if (part === 'inventaire') handleInventory(rules, paragraph, allLines);
    if (part === 'recommence' || part === 'reprends') handleDead(rules, paragraph, log);
  }

  rules.hidden?.[paragraph.identifier]?.forEach((next) => nexts.push({ ...next }));

  let image;
  if (allLines.toLowerCase().includes('consulte l’ordinateur')) {
    image = handleComputer(rules, paragraph, allLines, nexts);
  } else if (allLines.endsWith(' FIN')) {
    // Fin de l'aventure : aucune suite, c'est normal.
  } else if (nexts.length === 0 && /^[+-]?\d+$/.test(paragraph.identifier.trim())) {
    throw new GeneratorError(`${where} : aucune suite trouvée dans le texte : ${allLines}`);
  }

  if (image !== undefined) {
    if (paragraph.image !== undefined) {
      throw new GeneratorError(
        `${where} : l'image de l'ordinateur remplacerait une image existante (${paragraph.image}).`,
      );
    }
    paragraph.image = `/${image}`;
  }

  paragraph.nextParagraphs.push(...nexts);
};

/** « Si tu possèdes X, va au N » : la suite N n'est proposée que si le lecteur a l'objet. */
const handleOwns = (rules, paragraph, next, nexts, log) => {
  const conditions = rules.owns?.[paragraph.identifier];
  if (!conditions) {
    log.warn(`Owns (${paragraph.identifier}) : suite ${next} ignorée, aucune règle « owns » pour ce paragraphe.`);
    return;
  }
  nexts.push(createNext(next, conditions[next]));
};

const handleInventory = (rules, paragraph, allLines) => {
  const entry = rules.inventory?.[paragraph.identifier];
  if (!entry) {
    throw new GeneratorError(
      `paragraphe ${paragraph.identifier} : mention de l'inventaire sans règle « inventory » : ${allLines}`,
    );
  }
  if (entry.choose) paragraph.chooseItems = [...entry.choose];
  if (entry.remove) paragraph.removeItems = [...entry.remove];
};

const handleDead = (rules, paragraph, log) => {
  if (rules.dead?.includes(paragraph.identifier)) {
    paragraph.isDead = true;
  } else if (!rules.notDead?.includes(paragraph.identifier)) {
    log.warn(`Dead (${paragraph.identifier}) : mention de recommencer sans règle « dead ».`);
  }
};

const handleComputer = (rules, paragraph, allLines, nexts) => {
  const rule = findComputerRule(rules, allLines);
  if (!rule) {
    throw new GeneratorError(
      `paragraphe ${paragraph.identifier} : consultation de l'ordinateur sans règle « computer » : ${allLines}`,
    );
  }
  nexts.unshift(...rule.nexts.map(({ identifier, condition }) => createNext(identifier, condition)));
  return rule.image;
};
