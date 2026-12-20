import assert from 'node:assert/strict';
import { test } from 'node:test';

import { enhanceParagraph, ERIC, HIDDEN, MIMI } from '../lib/enhance.js';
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
