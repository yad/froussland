import { GeneratorError } from './errors.js';
import { createNext } from './model.js';

export const MIMI = 'Mimi Merlin';
export const ERIC = 'Eric Brian';
export const HIDDEN = 'hidden';

const isInteger = (text) => /^[+-]?\d+$/.test(text);

const hasWord = (token) => /[\p{L}\p{N}]/u.test(token);

/**
 * Le renvoi « Mimi, va au 8 » ne vaut que pour Mimi quand le prénom ouvre la phrase.
 * Dans « Si tu réveilles Mimi, va au 89 », Mimi est un complément : le lecteur
 * (Éric) peut suivre ce renvoi. `parts` = texte coupé sur espaces, points et virgules,
 * `i` = position du « au » ; la forme attendue est « <avant> mimi _ va au N ».
 */
const characterOf = (parts, i) => {
  const name = parts[i - 3];
  if (name !== 'mimi' && name !== 'éric' && name !== 'eric') return undefined;
  const before = parts[i - 4];
  if (before !== undefined && hasWord(before)) return undefined;
  return name === 'mimi' ? MIMI : ERIC;
};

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
export const enhanceParagraph = (rules, paragraph, lines, log, usage = new Set()) => {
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
        const character = characterOf(parts, i);
        if (character) {
          nexts.push(createNext(next, character));
        } else if (allLines.includes('possèdes')) {
          handleOwns(rules, paragraph, next, nexts, log, usage);
        } else {
          nexts.push(createNext(next));
        }
      }
    }

    if (part === 'inventaire') handleInventory(rules, paragraph, allLines, usage);
    if (part === 'recommence' || part === 'reprends') handleDead(rules, paragraph, log, usage);
  }

  const hidden = rules.hidden?.[paragraph.identifier];
  if (!hidden && /paragraphe correspondant/i.test(allLines)) {
    throw new GeneratorError(
      `${where} : le texte renvoie à un numéro que le lecteur doit trouver lui-même ` +
        `(« paragraphe correspondant ») : déclarer une règle « hidden » : ${allLines}`,
    );
  }
  if (hidden) usage.add(`hidden:${paragraph.identifier}`);
  hidden?.forEach((next) => nexts.push({ ...next }));

  let image;
  if (allLines.toLowerCase().includes('consulte l’ordinateur')) {
    image = handleComputer(rules, paragraph, allLines, nexts, usage);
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
const handleOwns = (rules, paragraph, next, nexts, log, usage) => {
  const conditions = rules.owns?.[paragraph.identifier];
  if (!conditions) {
    log.warn(`Owns (${paragraph.identifier}) : suite ${next} ignorée, aucune règle « owns » pour ce paragraphe.`);
    return;
  }
  usage.add(`owns:${paragraph.identifier}`);
  nexts.push(createNext(next, conditions[next]));
};

const handleInventory = (rules, paragraph, allLines, usage) => {
  const entry = rules.inventory?.[paragraph.identifier];
  if (!entry) {
    throw new GeneratorError(
      `paragraphe ${paragraph.identifier} : mention de l'inventaire sans règle « inventory » : ${allLines}`,
    );
  }
  usage.add(`inventory:${paragraph.identifier}`);
  if (entry.choose) paragraph.chooseItems = [...entry.choose];
  if (entry.remove) paragraph.removeItems = [...entry.remove];
};

const handleDead = (rules, paragraph, log, usage) => {
  if (rules.dead?.includes(paragraph.identifier)) {
    usage.add(`dead:${paragraph.identifier}`);
    paragraph.isDead = true;
  } else if (rules.notDead?.includes(paragraph.identifier)) {
    usage.add(`notDead:${paragraph.identifier}`);
  } else {
    log.warn(`Dead (${paragraph.identifier}) : mention de recommencer sans règle « dead ».`);
  }
};

const handleComputer = (rules, paragraph, allLines, nexts, usage) => {
  const rule = findComputerRule(rules, allLines);
  if (!rule) {
    throw new GeneratorError(
      `paragraphe ${paragraph.identifier} : consultation de l'ordinateur sans règle « computer » : ${allLines}`,
    );
  }
  usage.add(`computer:${rule.match}`);
  nexts.unshift(...rule.nexts.map(({ identifier, condition }) => createNext(identifier, condition)));
  return rule.image;
};

/** Règles déclarées dans le livre, sous la même forme que le suivi d'usage ci-dessus. */
export const listRuleKeys = (rules) => [
  ...Object.keys(rules.inventory ?? {}).map((id) => `inventory:${id}`),
  ...Object.keys(rules.owns ?? {}).map((id) => `owns:${id}`),
  ...(rules.dead ?? []).map((id) => `dead:${id}`),
  ...(rules.notDead ?? []).map((id) => `notDead:${id}`),
  ...Object.keys(rules.hidden ?? {}).map((id) => `hidden:${id}`),
  ...(rules.computer ?? []).map(({ match }) => `computer:${match}`),
];
