import * as cheerio from 'cheerio';

import { GeneratorError } from './errors.js';
import { createChapter, createParagraph } from './model.js';

/** Espaces insécables → espaces, sauts de ligne → espaces, espaces multiples réduits. */
export const cleanText = (text) => {
  let result = text.replaceAll('\u00A0', ' ').replaceAll('\n', ' ');
  for (let i = 0; i < 5; i++) result = result.replaceAll('  ', ' ');
  return result;
};

const nbspToSpace = (text) => text.replaceAll('\u00A0', ' ');

const isInteger = (text) => /^\s*[+-]?\d+\s*$/.test(text);

/**
 * Lit un chapitre XHTML d'epub.
 *
 * Les epub sont du XHTML valide : on les lit en mode XML (les balises `<a id="…"/>`
 * auto-fermantes ne doivent pas avaler le texte qui suit).
 *
 * @param {string} xhtml contenu du fichier
 * @param {number} chapterIdentifier numéro du chapitre dans le livre
 * @param {object} [hooks]
 * @param {(paragraph, lines: string[]) => void} [hooks.onParagraph] appelé pour chaque paragraphe lu
 * @param {(text: string) => string} [hooks.fixText] corrige les coquilles du texte source
 */
export const parseChapter = (xhtml, chapterIdentifier, { onParagraph, fixText = (text) => text } = {}) => {
  const $ = cheerio.load(xhtml, { xmlMode: true });
  const chapter = createChapter(chapterIdentifier);

  const h1 = $('h1').first();
  chapter.title = h1.length ? nbspToSpace(h1.text()) : undefined;

  $('section').each((_, element) => {
    const section = $(element);
    if (section.attr('class') !== 'section1') return;

    const paragraph = createParagraph();
    chapter.paragraphs.push(paragraph);

    const h2 = section.find('h2').first();
    if (!h2.length) {
      throw new GeneratorError(`Chapitre ${chapterIdentifier} : section sans titre <h2>.`);
    }
    const heading = nbspToSpace(h2.text());
    paragraph.identifier = heading;
    if (!isInteger(heading)) paragraph.title = heading;

    // Les <p> et <li> de la section, dans l'ordre du document (y compris les légendes d'images).
    const lines = section
      .find('p, li')
      .map((__, node) => fixText(cleanText($(node).text())))
      .get();
    paragraph.texts.push(...lines);

    section.find('figure').each((__, figureElement) => {
      const figure = $(figureElement);
      const images = figure.find('img');
      if (images.length !== 1) {
        throw new GeneratorError(
          `Paragraphe ${heading} : une figure doit contenir exactement une image (${images.length} trouvée(s)).`,
        );
      }
      const src = `/${images.attr('src')}`;

      const legends = figure
        .find('p')
        .map((___, node) => nbspToSpace($(node).text()))
        .get();

      if (legends.length === 0) {
        paragraph.image = src;
        return;
      }
      if (legends.length > 1) {
        throw new GeneratorError(`Paragraphe ${heading} : une figure a plusieurs légendes.`);
      }

      // La légende commence par le numéro du paragraphe illustré : « 47 • Madame Henry ? »
      const [legend] = legends;
      const target = legend.split(/[ •.]/)[0].trim();
      const matches = chapter.paragraphs.filter((p) => p.identifier === target);
      if (matches.length !== 1) {
        throw new GeneratorError(
          `Paragraphe ${heading} : légende « ${legend} » → paragraphe ${target} introuvable ou en double dans le chapitre.`,
        );
      }

      const index = paragraph.texts.indexOf(legend);
      if (index !== -1) paragraph.texts.splice(index, 1);
      matches[0].legend = legend;
      matches[0].image = src;
    });

    onParagraph?.(paragraph, lines);
  });

  return chapter;
};
