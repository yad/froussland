import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { cleanText, parseChapter } from '../lib/parser.js';

const xhtml = readFileSync(new URL('./fixtures/chapter.xhtml', import.meta.url), 'utf8');

test('cleanText remplace insécables et sauts de ligne et réduit les espaces', () => {
  assert.equal(cleanText('a\u00A0b\nc     d'), 'a b c d');
});

test('parseChapter lit le titre, les paragraphes et ignore les autres sections', () => {
  const chapter = parseChapter(xhtml, 4);
  assert.equal(chapter.identifier, 4);
  assert.equal(chapter.title, 'Vendredi 17h26 : peur');
  assert.deepEqual(chapter.paragraphs.map((p) => p.identifier), ['1', '2', '3']);
  assert.equal(chapter.paragraphs[0].title, undefined);
});

test('parseChapter décode les entités et ne perd pas le texte après <a/>', () => {
  const [first] = parseChapter(xhtml, 1).paragraphs;
  assert.equal(first.texts[0], 'Intro avec des espaces et un retour ligne collé, Poupy & Sons.');
});

test("une légende est rattachée au paragraphe qu'elle illustre et retirée du texte", () => {
  const [, second, third] = parseChapter(xhtml, 1).paragraphs;
  assert.equal(second.image, '/images/a.jpg');
  assert.equal(second.legend, '2 • Une légende');
  assert.deepEqual(second.texts, ['Suite. Va au 3.']);
  assert.equal(third.image, '/images/b.jpg');
  assert.equal(third.legend, undefined);
});

test('parseChapter appelle onParagraph avec toutes les lignes (légende comprise)', () => {
  const seen = [];
  parseChapter(xhtml, 1, { onParagraph: (p, lines) => seen.push([p.identifier, lines.length]) });
  assert.deepEqual(seen, [['1', 2], ['2', 2], ['3', 1]]);
});

test('fixText corrige les coquilles avant toute analyse', () => {
  const [first] = parseChapter(xhtml, 1, { fixText: (t) => t.replace('Intro', 'Début') }).paragraphs;
  assert.match(first.texts[0], /^Début/);
});

test('une légende qui vise un paragraphe inconnu est une erreur claire', () => {
  const broken = xhtml.replace('2 • Une légende', '99 • Une légende');
  assert.throws(() => parseChapter(broken, 1), /paragraphe 99 introuvable/);
});
