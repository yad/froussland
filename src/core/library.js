import allSeries from './books/series.json';
import allBooks from './books/books.json';
import allCharacters from './books/characters.json';

// Chaque livre est un gros JSON : on ne le charge que quand on l'ouvre.
const bookLoaders = import.meta.glob('./books/*/*.json', { import: 'default' });
const bookCache = new Map();

export const getSeries = () => allSeries;
export const getBooks = (series) => allBooks.filter((book) => book.series === series);
export const getCharacters = (series) => allCharacters.filter((c) => c.series === series);

export const findSeries = (series) => allSeries.find((s) => s.title === series) ?? null;
export const findBook = (series, title) =>
  allBooks.find((book) => book.series === series && book.title === title) ?? null;

/** Charge un livre. Renvoie null s'il n'existe pas (encore). */
// La même promesse est renvoyée à chaque appel (nécessaire pour `use()` de React).
export const loadBook = (series, title) => {
  const cacheKey = `${series}/${title}`;
  if (!bookCache.has(cacheKey)) {
    const loader = bookLoaders[`./books/${series}/${title}.json`];
    const promise = loader
      ? loader().catch((error) => {
          bookCache.delete(cacheKey); // on pourra réessayer
          throw error;
        })
      : Promise.resolve(null);
    bookCache.set(cacheKey, promise);
  }
  return bookCache.get(cacheKey);
};

/** Construit une URL en encodant chaque segment ("Week-End d'Enfer" contient espaces et apostrophe). */
export const bookPath = (...segments) =>
  `/${segments.filter(Boolean).map(encodeURIComponent).join('/')}`;
