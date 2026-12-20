import assert from 'node:assert/strict';
import { test } from 'node:test';

import { browseBook, findOrphans, findWay, solveBook } from '../lib/graph.js';
import { createBook, createChapter, createNext, createParagraph } from '../lib/model.js';

const bookOf = (links) => {
  const book = createBook('Série - Test');
  const chapter = createChapter(1);
  for (const [id, nexts] of Object.entries(links)) {
    const paragraph = createParagraph(id);
    paragraph.nextParagraphs.push(...nexts.map((n) => (typeof n === 'string' ? createNext(n) : n)));
    chapter.paragraphs.push(paragraph);
  }
  book.chapters.push(chapter);
  return book;
};

test('browseBook liste les arêtes et findOrphans les paragraphes inaccessibles', () => {
  const { paragraphs, edges } = browseBook(bookOf({ 1: ['2'], 2: ['3'], 3: [], 4: ['3'] }));
  assert.deepEqual([...edges.entries()], [['1', ['2']], ['2', ['3']]]);
  assert.deepEqual(findOrphans(paragraphs, edges), ['4']);
});

test('un renvoi vers un paragraphe inexistant est une erreur', () => {
  assert.throws(() => browseBook(bookOf({ 1: ['2'], 2: ['9'] })), /renvoie au 9, qui n'existe pas/);
});

test('un numéro de paragraphe en double est une erreur', () => {
  const book = bookOf({ 1: ['2'], 2: [] });
  book.chapters[0].paragraphs.push(createParagraph('2'));
  assert.throws(() => browseBook(book), /paragraphe 2 en double/);
});

test('findWay trouve un chemin sans tourner en rond', () => {
  const edges = new Map([['1', ['2', '3']], ['2', ['1']], ['3', ['4']]]);
  assert.deepEqual(findWay(edges, new Set(['2', '3']), '1', '4'), ['1', '3', '4']);
  assert.equal(findWay(edges, new Set(['2']), '1', '4'), null);
});

test('solveBook cherche un chemin par personnage', () => {
  const { paragraphs, edges } = browseBook(
    bookOf({
      1: [createNext('2', 'Mimi Merlin'), createNext('3', 'Eric Brian')],
      2: ['4'],
      3: ['4'],
      4: [],
    }),
  );
  const solutions = solveBook(paragraphs, edges);
  assert.deepEqual(solutions['Mimi Merlin'], ['1', '2', '4']);
  assert.deepEqual(solutions['Eric Brian'], ['1', '3', '4']);
});
