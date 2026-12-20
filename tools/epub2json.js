#!/usr/bin/env node
// Transforme les chapitres d'epub (tools/data) en livres JSON pour l'application
// (src/core/books/<Série>/<Livre>.json).
//
//   npm run epub2json                 génère tous les livres
//   npm run epub2json -- --check      ne rien écrire, signaler les différences (code 1 si écart)
//   npm run epub2json -- --book Reflets   un seul livre (le titre contient le texte)
//   --data <dossier>  epub extraits (défaut : tools/data)
//   --out <dossier>   livres JSON    (défaut : src/core/books)

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { BOOKS } from './lib/books/index.js';
import { GeneratorError } from './lib/errors.js';
import { generateBook } from './lib/generate.js';

const toolsDir = path.dirname(fileURLToPath(import.meta.url));

const { values } = parseArgs({
  options: {
    data: { type: 'string', default: path.join(toolsDir, 'data') },
    out: { type: 'string', default: path.join(toolsDir, '..', 'src', 'core', 'books') },
    book: { type: 'string' },
    check: { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
});

if (values.help) {
  console.log(`Usage : npm run epub2json -- [options]

  --check          ne rien écrire, signaler les différences (code de sortie 1 si écart)
  --book <texte>   un seul livre (son titre contient le texte)
  --data <dossier> chapitres d'epub (défaut : tools/data)
  --out <dossier>  livres JSON (défaut : src/core/books)
  -h, --help       cette aide`);
  process.exit(0);
}

const dataDir = path.resolve(values.data);
const outDir = path.resolve(values.out);

const run = () => {
  if (!existsSync(dataDir)) throw new GeneratorError(`Dossier de données introuvable : ${dataDir}`);

  const known = new Set(BOOKS.map((book) => book.dir));
  for (const entry of readdirSync(dataDir, { withFileTypes: true })) {
    if (entry.isDirectory() && !known.has(entry.name)) {
      console.warn(`Dossier ignoré (livre inconnu, à déclarer dans tools/lib/books/index.js) : ${entry.name}`);
    }
  }

  const selected = BOOKS.filter(
    (book) =>
      existsSync(path.join(dataDir, book.dir)) &&
      (!values.book || book.title.toLowerCase().includes(values.book.toLowerCase())),
  );
  if (selected.length === 0) throw new GeneratorError('Aucun livre à générer.');

  let differences = 0;
  for (const book of selected) {
    const { series, name, json } = generateBook({ dataDir, ...book }, console);
    const target = path.join(outDir, series, `${name}.json`);

    if (values.check) {
      const current = existsSync(target) ? readFileSync(target, 'utf8') : null;
      // Même contenu à la fin de ligne près (autocrlf de git sous Windows).
      const same = current?.replace(/\r\n/g, '\n') === json;
      if (!same) differences++;
      console.log(same ? `identique : ${target}` : `DIFFÉRENT : ${target}`);
    } else {
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, json, 'utf8');
      console.log(`écrit : ${target}`);
    }
  }

  if (differences > 0) process.exitCode = 1;
};

try {
  run();
} catch (error) {
  if (error instanceof GeneratorError) {
    console.error(`Erreur : ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
