import { describe, expect, it } from 'vitest';

import { applyParagraph, findParagraph, getChoices, isSameParagraphNumber } from './game';

const book = {
  chapters: [
    { identifier: 1, title: 'Chapitre un', paragraphs: [{ identifier: '1' }, { identifier: '2' }] },
    { identifier: 2, title: 'Chapitre deux', paragraphs: [{ identifier: '3' }] },
  ],
};

describe('findParagraph', () => {
  it('donne le titre du chapitre au premier paragraphe seulement', () => {
    expect(findParagraph(book, '1').title).toBe('Chapitre un');
    expect(findParagraph(book, '2').title).toBeUndefined();
    expect(findParagraph(book, '3').title).toBe('Chapitre deux');
  });

  it('accepte un numéro et renvoie null si inconnu', () => {
    expect(findParagraph(book, 2).identifier).toBe('2');
    expect(findParagraph(book, '99')).toBeNull();
  });
});

describe('applyParagraph', () => {
  it('ajoute, retire les objets à choisir et les objets perdus', () => {
    const result = applyParagraph(['Tazer', 'Bocal'], {
      addItems: ['Téléphone'],
      chooseItems: ['Bocal', 'Tube'],
      removeItems: ['Tazer'],
    });
    expect(result).toEqual(['Téléphone']);
  });

  it('est idempotent', () => {
    const paragraph = { addItems: ['A'], removeItems: ['B'] };
    const once = applyParagraph(['B'], paragraph);
    expect(applyParagraph(once, paragraph)).toEqual(once);
  });
});

describe('getChoices', () => {
  const paragraph = {
    nextParagraphs: [
      { identifier: '10', condition: 'Mimi Merlin' },
      { identifier: '11', condition: 'Eric Brian' },
      { identifier: '12', condition: 'Bocal' },
      { identifier: '13', condition: 'hidden' },
      { identifier: '14' },
    ],
  };

  it('filtre selon le personnage et les objets, garde les numéros cachés', () => {
    const labels = getChoices(paragraph, [], 'Mimi Merlin').map((c) => c.label);
    expect(labels).toEqual(['10', 'N° ?', '14']);
    const withItem = getChoices(paragraph, ['Bocal'], 'Eric Brian').map((c) => c.label);
    expect(withItem).toEqual(['11', '12', 'N° ?', '14']);
  });

  it('affiche ">" quand il ne reste qu\'un choix et FIN quand il n\'y en a aucun', () => {
    expect(getChoices({ nextParagraphs: [{ identifier: '5' }] }, [], 'x')[0].label).toBe('>');
    expect(getChoices({ nextParagraphs: [] }, [], 'x')).toEqual([{ end: true, label: 'FIN !' }]);
  });

  it('ne masque pas un unique choix caché derrière ">"', () => {
    const [choice] = getChoices({ nextParagraphs: [{ identifier: '9', condition: 'hidden' }] }, [], 'x');
    expect(choice.hidden).toBe(true);
    expect(choice.label).toBe('N° ?');
  });
});

describe('isSameParagraphNumber', () => {
  it('ignore espaces et zéros de tête', () => {
    expect(isSameParagraphNumber(' 185 ', '185')).toBe(true);
    expect(isSameParagraphNumber('0185', '185')).toBe(true);
    expect(isSameParagraphNumber('', '185')).toBe(false);
    expect(isSameParagraphNumber('184', '185')).toBe(false);
  });
});
