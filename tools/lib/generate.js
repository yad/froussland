import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { enhanceParagraph, ERIC, MIMI } from './enhance.js';
import { GeneratorError } from './errors.js';
import { browseBook, findOrphans, solveBook } from './graph.js';
import { createBook, createNext, toJson } from './model.js';
import { parseChapter } from './parser.js';

const CHAPTER_FILE = /_c\d+\.xhtml$/;

/** Dossier contenant les xhtml : accepte un epub extrait tel quel (…/OEBPS) ou à plat. */
const resolveContentDir = (epubDir) => {
  const oebps = path.join(epubDir, 'OEBPS');
  return existsSync(oebps) ? oebps : epubDir;
};

const readChapterFiles = (epubDir) => {
  const dir = resolveContentDir(epubDir);
  const files = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && CHAPTER_FILE.test(entry.name))
    .map((entry) => entry.name)
    .sort();
  if (files.length === 0) throw new GeneratorError(`Aucun chapitre (*_cNN.xhtml) dans ${dir}.`);
  return files.map((name) => path.join(dir, name));
};

/** Livre linéaire : les paragraphes sont numérotés 1, 2, 3… et s'enchaînent. */
const linkSequentially = (book) => {
  let id = 1;
  let current;
  for (const chapter of book.chapters) {
    for (const paragraph of chapter.paragraphs) {
      paragraph.identifier = String(id);
      id++;
      paragraph.nextParagraphs.push(createNext(id));
      current = paragraph;
    }
  }
  if (current) current.nextParagraphs.length = 0;
};

/** Objets à retirer du sac au début du livre : tous ceux qu'on peut y avoir ramassés. */
const allChoosableItems = (book) => [
  ...new Set(
    book.chapters.flatMap((chapter) => chapter.paragraphs.flatMap((p) => p.chooseItems ?? [])),
  ),
];

/** Kit de départ au paragraphe 1, et sac vidé quand on recommence un chapitre après une mort. */
const applyItemRules = (book, rules) => {
  for (const chapter of book.chapters) {
    const first = chapter.paragraphs[0];
    if (!first) throw new GeneratorError(`${book.title} : le chapitre ${chapter.identifier} est vide.`);

    if (first.identifier === '1') {
      first.addItems = [...rules.startingItems];
      first.removeItems = allChoosableItems(book);
    }

    for (const paragraph of chapter.paragraphs) {
      const leadsBackToStart = paragraph.nextParagraphs.some((n) => n.identifier === first.identifier);
      if (paragraph.isDead && leadsBackToStart) {
        const removeItems = [...new Set(chapter.paragraphs.flatMap((p) => p.chooseItems ?? []))];
        if (removeItems.length > 0) paragraph.removeItems = removeItems;
      }
    }
  }
};

/** Applique les corrections de coquilles du livre et compte combien de fois chacune a servi. */
const createTextFixer = (fixes = []) => {
  const counts = fixes.map(() => 0);
  const fixText = (text) =>
    fixes.reduce((current, { from, to }, index) => {
      if (!current.includes(from)) return current;
      counts[index] += current.split(from).length - 1;
      return current.replaceAll(from, to);
    }, text);
  const unused = () => fixes.filter((_, index) => counts[index] === 0);
  return { fixText, unused };
};

const formatPath = (way) => (way ? way.join('.') : 'aucun chemin trouvé');

/**
 * Génère le JSON d'un livre à partir de ses chapitres epub.
 *
 * @returns {{ title, series, name, json: string }}
 */
export const generateBook = ({ dataDir, dir, title, rules }, log) => {
  log.log(`========== ${title} ==========`);

  const book = createBook(title);
  const { fixText, unused } = createTextFixer(rules?.textFixes);
  const files = readChapterFiles(path.join(dataDir, dir));

  for (const file of files) {
    const chapter = parseChapter(
      // Sous Windows, git peut avoir converti les fins de ligne en CRLF.
      readFileSync(file, 'utf8').replace(/\r\n?/g, '\n'),
      book.chapters.length + 1,
      {
        fixText,
        onParagraph: rules ? (paragraph, lines) => enhanceParagraph(rules, paragraph, lines, log) : undefined,
      },
    );
    book.chapters.push(chapter);
  }

  for (const { from } of unused()) {
    log.warn(`Correction de texte inutilisée (la source a peut-être changé) : « ${from} »`);
  }

  if (!rules) {
    linkSequentially(book);
  } else {
    const { paragraphs, edges } = browseBook(book);

    for (const orphan of findOrphans(paragraphs, edges)) {
      log.warn(`Orphan (${orphan}) : aucun paragraphe n'y mène.`);
    }

    const solutions = solveBook(paragraphs, edges);
    log.log(`[${MIMI} solution] : ${formatPath(solutions[MIMI])}`);
    log.log(`[${ERIC} solution] : ${formatPath(solutions[ERIC])}`);

    applyItemRules(book, rules);
  }

  const separator = ' - ';
  const index = title.indexOf(separator);
  if (index === -1) throw new GeneratorError(`Titre « ${title} » : attendu « Série - Livre ».`);
  const series = title.slice(0, index);
  const name = title.slice(index + separator.length);

  return { title, series, name, json: toJson(book) };
};
