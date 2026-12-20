// Structures du livre. Seul l'ordre des clés dans `toJson` compte pour la sortie.

export const createParagraph = (identifier) => ({
  identifier,
  title: undefined,
  addItems: undefined,
  removeItems: undefined,
  chooseItems: undefined,
  image: undefined,
  legend: undefined,
  texts: [],
  nextParagraphs: [],
  isDead: undefined,
});

export const createChapter = (identifier) => ({
  identifier,
  title: undefined,
  paragraphs: [],
});

export const createNext = (identifier, condition) =>
  condition === undefined
    ? { identifier: String(identifier) }
    : { identifier: String(identifier), condition };

export const createBook = (title) => ({ title, chapters: [] });

const defined = (object) =>
  Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined && value !== null));

/**
 * JSON identique à celui de l'ancien générateur .NET : clés en camelCase dans
 * l'ordre des propriétés C#, valeurs nulles omises, indentation de 2 espaces,
 * caractères accentués non échappés, BOM UTF-8 en tête.
 */
export const toJson = (book) => {
  const next = ({ identifier, condition }) => defined({ identifier, condition });
  const paragraph = (p) =>
    defined({
      identifier: p.identifier,
      title: p.title,
      addItems: p.addItems,
      removeItems: p.removeItems,
      chooseItems: p.chooseItems,
      image: p.image,
      legend: p.legend,
      texts: p.texts,
      nextParagraphs: p.nextParagraphs.map(next),
      isDead: p.isDead,
    });
  const chapter = (c) =>
    defined({ identifier: c.identifier, title: c.title, paragraphs: c.paragraphs.map(paragraph) });

  const json = JSON.stringify(
    defined({ title: book.title, chapters: book.chapters.map(chapter) }),
    null,
    2,
  );
  return `\uFEFF${json}`;
};
