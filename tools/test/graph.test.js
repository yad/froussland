import assert from 'node:assert/strict';
import { test } from 'node:test';

import { checkBook, checkConditions, explainBlocked, playBook } from '../lib/graph.js';
import { createBook, createChapter, createNext, createParagraph } from '../lib/model.js';

const MIMI = 'Mimi Merlin';
const ERIC = 'Eric Brian';

const bookOf = (links, extra = {}) => {
  const book = createBook('Série - Test');
  const chapter = createChapter(1);
  for (const [id, nexts] of Object.entries(links)) {
    const paragraph = createParagraph(id);
    paragraph.nextParagraphs.push(...nexts.map((n) => (typeof n === 'string' ? createNext(n) : n)));
    Object.assign(paragraph, extra[id]);
    chapter.paragraphs.push(paragraph);
  }
  book.chapters.push(chapter);
  return book;
};

test('un renvoi vers un paragraphe inexistant est une erreur', () => {
  assert.throws(() => checkBook(bookOf({ 1: ['2'], 2: ['9'] })), /renvoie au 9, qui n'existe pas/);
});

test('un numéro de paragraphe en double est une erreur', () => {
  const book = bookOf({ 1: ['2'], 2: [] });
  book.chapters[0].paragraphs.push(createParagraph('2'));
  assert.throws(() => checkBook(book), /paragraphe 2 en double/);
});

test('une condition qui n\'est ni personnage ni objet obtenable est une erreur', () => {
  const book = bookOf({ 1: [createNext('2', 'Clef introuvable')], 2: [] });
  const { paragraphs } = checkBook(book);
  assert.throws(() => checkConditions(book, paragraphs, [MIMI, ERIC]), /« Clef introuvable »/);

  const ok = bookOf({ 1: [createNext('2', 'Clef')], 2: [] }, { 1: { chooseItems: ['Clef'] } });
  assert.doesNotThrow(() => checkConditions(ok, checkBook(ok).paragraphs, [MIMI, ERIC]));
});

test('playBook trouve le plus court chemin par personnage', () => {
  const book = bookOf({
    1: [createNext('2', MIMI), createNext('3', ERIC)],
    2: ['9'],
    3: ['5'],
    5: ['9'],
    9: [],
  });
  const { paragraphs } = checkBook(book);
  assert.deepEqual(playBook(paragraphs, MIMI).path, ['1', '2', '9']);
  assert.deepEqual(playBook(paragraphs, ERIC).path, ['1', '3', '5', '9']);
});

test('playBook tient compte des objets : sans l\'objet, la suite est fermée', () => {
  const links = { 1: ['2'], 2: [createNext('3', 'Clef'), createNext('1')], 3: [] };
  const without = checkBook(bookOf(links)).paragraphs;
  const result = playBook(without, MIMI);
  assert.equal(result.path, null);
  assert.deepEqual(explainBlocked(without, result.visited), [{ from: '2', to: '3', condition: 'Clef' }]);

  const withItem = checkBook(bookOf(links, { 1: { chooseItems: ['Clef'] } })).paragraphs;
  assert.deepEqual(playBook(withItem, MIMI).path, ['1', '2', '3']);
});

test('playBook propose chaque objet d\'un choix multiple et retire les objets perdus', () => {
  const links = { 1: ['2'], 2: [createNext('3', 'B')], 3: [] };
  const choose = { 1: { chooseItems: ['A', 'B'] } };
  assert.deepEqual(playBook(checkBook(bookOf(links, choose)).paragraphs, MIMI).path, ['1', '2', '3']);

  const lost = { ...choose, 2: { removeItems: ['B'] } };
  assert.equal(playBook(checkBook(bookOf(links, lost)).paragraphs, MIMI).path, null);
});
