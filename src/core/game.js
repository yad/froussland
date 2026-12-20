// Règles du livre-jeu, sans React ni stockage : tout est pur et testable.

export const HIDDEN = 'hidden';

/** Retrouve un paragraphe par son numéro (le titre du chapitre s'applique au premier). */
export const findParagraph = (book, id) => {
  const wanted = String(id);
  for (const chapter of book.chapters) {
    const index = chapter.paragraphs.findIndex((p) => p.identifier === wanted);
    if (index !== -1) {
      return {
        title: index === 0 ? chapter.title : undefined,
        ...chapter.paragraphs[index],
      };
    }
  }
  return null;
};

/**
 * Inventaire une fois arrivé sur un paragraphe : on ajoute les objets gagnés,
 * puis on retire les objets à choisir (on n'en gardera qu'un) et ceux perdus.
 * L'opération est idempotente.
 */
export const applyParagraph = (inventory, paragraph) => {
  const items = new Set(inventory);
  paragraph.addItems?.forEach((item) => items.add(item));
  paragraph.chooseItems?.forEach((item) => items.delete(item));
  paragraph.removeItems?.forEach((item) => items.delete(item));
  return Array.from(items);
};

/** Choix proposés au lecteur à la fin d'un paragraphe. */
export const getChoices = (paragraph, inventory, character) => {
  const choices = (paragraph.nextParagraphs ?? [])
    .filter(
      ({ condition }) =>
        !condition ||
        condition === HIDDEN ||
        condition === character ||
        inventory.includes(condition),
    )
    .map(({ identifier, condition }) => {
      const hidden = condition === HIDDEN;
      return { identifier, hidden, label: hidden ? 'N° ?' : identifier };
    });

  if (choices.length === 0) {
    return [{ end: true, label: 'FIN !' }];
  }
  if (choices.length === 1 && !choices[0].hidden) {
    return [{ ...choices[0], label: '>' }];
  }
  return choices;
};

/** Compare un numéro saisi ("012", " 12 ") au numéro attendu ("12"). */
export const isSameParagraphNumber = (typed, expected) => {
  const normalize = (value) => String(value).trim().replace(/^0+(?=\d)/, '');
  const value = normalize(typed);
  return value !== '' && value === normalize(expected);
};
