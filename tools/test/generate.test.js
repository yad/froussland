import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { BOOKS } from '../lib/books/index.js';
import { silentLogger } from '../lib/errors.js';
import { generateBook } from '../lib/generate.js';
import { createBook, createParagraph, toJson } from '../lib/model.js';

const toolsDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dataDir = path.join(toolsDir, 'data');
const booksDir = path.join(toolsDir, '..', 'src', 'core', 'books');

// Les JSON de l'application sont générés : les régénérer ne doit rien changer.
for (const book of BOOKS) {
  test(`${book.title} : la sortie correspond au JSON de l'application`, () => {
    const { series, name, json } = generateBook({ dataDir, ...book }, silentLogger);
    const target = path.join(booksDir, series, `${name}.json`);
    assert.ok(existsSync(target), `${target} manquant`);
    assert.equal(json, readFileSync(target, 'utf8').replace(/\r\n/g, '\n'));
  });
}

test("chaque personnage peut terminer chaque livre (Éric était bloqué dans le Cauchemar)", () => {
  const warnings = [];
  const log = { log() {}, warn: (message) => warnings.push(message) };
  for (const book of BOOKS.filter((b) => b.rules)) {
    assert.doesNotThrow(() => generateBook({ dataDir, ...book }, log), book.title);
  }
  assert.deepEqual(warnings.filter((w) => w.startsWith('Règle inutilisée')), []);
});

test('un personnage qui ne peut pas finir le livre fait échouer la génération, avec la raison', () => {
  const section = (id, body) =>
    `<section class="section1"><h2><b>${id}</b></h2>${body}</section>`;
  const xhtml = `<html><body><section class="chapter"><h1>Chapitre</h1>
    ${section(1, '<p>Mimi, va au 2. Éric, va au 3.</p>')}
    ${section(2, '<p>Va au 4.</p>')}
    ${section(3, '<p>Un cul-de-sac. — Mimi, va au 4.</p>')}
    ${section(4, '<p>Bravo. FIN</p>')}
  </section></body></html>`;

  const copy = mkdtempSync(path.join(tmpdir(), 'froussland-block-'));
  try {
    mkdirSync(path.join(copy, 'livre.epub'));
    writeFileSync(path.join(copy, 'livre.epub', 'x_c01.xhtml'), xhtml);
    const book = { dataDir: copy, dir: 'livre.epub', title: 'Série - Livre', rules: { startingItems: [] } };
    assert.throws(
      () => generateBook(book, silentLogger),
      /« Eric Brian » ne peut pas terminer le livre[\s\S]*§3 → §4 réservé à « Mimi Merlin »/,
    );
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

test('le Cauchemar : kit de départ, sac vidé et correction des coquilles', () => {
  const cauchemar = BOOKS.find((b) => b.title.includes('Cauchemar'));
  const { json } = generateBook({ dataDir, ...cauchemar }, silentLogger);
  const data = JSON.parse(json.slice(1));
  const paragraphs = data.chapters.flatMap((c) => c.paragraphs);

  const first = paragraphs[0];
  assert.deepEqual(first.addItems, ['Tazer', 'Bombe au poivre', 'Téléphone portable', 'Électropass']);
  assert.ok(first.removeItems.includes('Bocal'));

  assert.ok(json.includes('Poupy & Sons'), 'les entités HTML doivent être décodées');
  assert.ok(!json.includes('11. i tu'), 'la coquille « i tu » doit être corrigée');
  assert.equal(paragraphs.find((p) => p.identifier === '173').nextParagraphs.at(-1).condition, 'hidden');
});

test('les fichiers sources en CRLF donnent la même sortie', () => {
  const copy = mkdtempSync(path.join(tmpdir(), 'froussland-crlf-'));
  try {
    for (const { dir } of BOOKS) {
      cpSync(path.join(dataDir, dir), path.join(copy, dir), { recursive: true });
    }
    for (const file of readdirSync(copy, { recursive: true, withFileTypes: true })) {
      if (!file.isFile()) continue;
      const full = path.join(file.parentPath, file.name);
      writeFileSync(full, readFileSync(full, 'utf8').replace(/\n/g, '\r\n'));
    }
    const reflets = BOOKS.find((b) => b.title.includes('Reflets'));
    const expected = generateBook({ dataDir, ...reflets }, silentLogger).json;
    assert.equal(generateBook({ dataDir: copy, ...reflets }, silentLogger).json, expected);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

test('toJson : BOM, camelCase, ordre des clés et valeurs vides omises', () => {
  const book = createBook('Série - Livre');
  const paragraph = createParagraph('1');
  paragraph.texts.push('é & <b>');
  book.chapters.push({ identifier: 1, title: undefined, paragraphs: [paragraph] });

  const json = toJson(book);
  assert.ok(json.startsWith('\uFEFF{'));
  assert.ok(json.includes('é & <b>'), 'pas d\'échappement des accents ni de <>&');
  assert.deepEqual(Object.keys(JSON.parse(json.slice(1)).chapters[0].paragraphs[0]), [
    'identifier',
    'texts',
    'nextParagraphs',
  ]);
});
