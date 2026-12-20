import assert from 'node:assert/strict';
import { test } from 'node:test';

import { enhanceParagraph, ERIC, HIDDEN, listRuleKeys, MIMI } from '../lib/enhance.js';
import { silentLogger } from '../lib/errors.js';
import { createParagraph } from '../lib/model.js';

const run = (rules, identifier, lines) => {
  const paragraph = createParagraph(identifier);
  enhanceParagraph(rules, paragraph, lines, silentLogger);
  return paragraph;
};

test('suites par personnage et suite commune', () => {
  const p = run({}, '1', ['Mimi, va au 2. Éric, va au 3.', 'Sinon, va au 4.']);
  assert.deepEqual(p.nextParagraphs, [
    { identifier: '2', condition: MIMI },
    { identifier: '3', condition: ERIC },
    { identifier: '4' },
  ]);
});

test('« si tu possèdes » : la suite exige l\'objet de la règle owns', () => {
  const rules = { owns: { 7: { 9: 'Bocal' } } };
  const p = run(rules, '7', ['Si tu possèdes le bocal, va au 9. Sinon va au 8.']);
  assert.deepEqual(p.nextParagraphs, [{ identifier: '9', condition: 'Bocal' }, { identifier: '8' }]);
});

test('un paragraphe sans suite est une erreur, sauf en fin d\'aventure', () => {
  assert.throws(() => run({}, '5', ['Rien à faire ici.']), /aucune suite/);
  assert.doesNotThrow(() => run({}, '5', ['Bravo, tu as gagné. FIN']));
});

test('un « va au » en bout de texte est signalé au lieu de planter', () => {
  assert.throws(() => run({}, '5', ['Pour continuer, va au']), /se termine par/);
});

test('inventaire sans règle = erreur ; avec règle = objets à choisir', () => {
  assert.throws(() => run({}, '3', ['Note-le sur ton inventaire. Va au 4.']), /inventory/);
  const rules = { inventory: { 3: { choose: ['A', 'B'] } } };
  const p = run(rules, '3', ['Note-le sur ton inventaire. Va au 4.']);
  assert.deepEqual(p.chooseItems, ['A', 'B']);
});

test('mort, numéro caché et écran d\'ordinateur', () => {
  const rules = {
    dead: ['6'],
    hidden: { 6: [{ identifier: '12', condition: HIDDEN }] },
    computer: [{ match: 'p. 45', image: 'images/c.jpg', nexts: [{ identifier: '47' }, { identifier: '31', condition: 'X' }] }],
  };
  const dead = run(rules, '6', ['Perdu. Recommence au 1.']);
  assert.equal(dead.isDead, true);
  assert.deepEqual(dead.nextParagraphs, [{ identifier: '1' }, { identifier: '12', condition: HIDDEN }]);

  const computer = run(rules, '8', ['Tu consulte l’ordinateur', 'Consulte l’ordinateur (voir p. 45).']);
  assert.equal(computer.image, '/images/c.jpg');
  assert.deepEqual(computer.nextParagraphs, [{ identifier: '47' }, { identifier: '31', condition: 'X' }]);
});

test('une image d\'ordinateur ne remplace jamais une image existante', () => {
  const rules = { computer: [{ match: 'p. 45', image: 'images/c.jpg', nexts: [{ identifier: '47' }] }] };
  const paragraph = createParagraph('8');
  paragraph.image = '/images/deja.jpg';
  assert.throws(
    () => enhanceParagraph(rules, paragraph, ['Consulte l’ordinateur p. 45'], silentLogger),
    /remplacerait une image/,
  );
});

test('« réveiller Mimi, va au 89 » : Mimi est un complément, pas une condition', () => {
  const p = run({}, '84', ['— Si tu essaies de réveiller Mimi, va au 89. Si tu attends, va au 94.']);
  assert.deepEqual(p.nextParagraphs, [{ identifier: '89' }, { identifier: '94' }]);

  const eric = run({}, '240', ['Si tu essaies de délivrer Éric, va au 225. Si tu utilises ton Tazer, va au 219.']);
  assert.deepEqual(eric.nextParagraphs, [{ identifier: '225' }, { identifier: '219' }]);

  const phone = run({}, '85', ['Si tu composes le numéro du téléphone portable de Mimi, va au 101.']);
  assert.deepEqual(phone.nextParagraphs, [{ identifier: '101' }]);
});

test('« Mimi, va au » ouvre bien une phrase : au début, après un point ou un tiret', () => {
  assert.deepEqual(run({}, '1', ['Mimi, va au 8. Éric, va au 15.']).nextParagraphs, [
    { identifier: '8', condition: MIMI },
    { identifier: '15', condition: ERIC },
  ]);
  assert.deepEqual(run({}, '1', ['Tu rentres chez toi. — Mimi, va au 8. — Éric, va au 15.']).nextParagraphs, [
    { identifier: '8', condition: MIMI },
    { identifier: '15', condition: ERIC },
  ]);
  assert.deepEqual(run({}, '1', ['Eric, va au 3.']).nextParagraphs, [{ identifier: '3', condition: ERIC }]);
});

test('les règles utilisées sont enregistrées pour repérer les règles périmées', () => {
  const rules = { inventory: { 3: { choose: ['A'] } }, dead: ['6'], hidden: { 6: [{ identifier: '9', condition: HIDDEN }] } };
  const usage = new Set();
  const paragraph = createParagraph('6');
  enhanceParagraph(rules, paragraph, ['Perdu. Recommence au 1.'], silentLogger, usage);
  assert.deepEqual([...usage].sort(), ['dead:6', 'hidden:6']);
  assert.deepEqual(listRuleKeys(rules).filter((key) => !usage.has(key)), ['inventory:3']);
});

test('« va au paragraphe correspondant » exige une règle hidden', () => {
  const lines = ['Si tu connais le numéro, va au paragraphe correspondant.', 'Sinon, va au 4.'];
  assert.throws(() => run({}, '9', lines), /hidden/);
  const p = run({ hidden: { 9: [{ identifier: '185', condition: HIDDEN }] } }, '9', lines);
  assert.deepEqual(p.nextParagraphs, [{ identifier: '4' }, { identifier: '185', condition: HIDDEN }]);
});
