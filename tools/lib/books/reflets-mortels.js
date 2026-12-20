import { ERIC, MIMI } from '../enhance.js';
import { STARTER_KIT } from './common.js';

const LETTRE_CODEE = 'Lettre codée';
const ETIQUETTE_DE_LA_VESTE = 'Étiquette de la veste';
const LIVRE_DE_LEPINE = 'Livre de Lépine';
const LAISSEZ_PASSER = 'Laissez-passer';
const BRASSARD_TREFLE = 'Brassard trèfle';
const BRASSARD_COEUR = 'Brassard cœur';
const EPEE_PIQUE = "Épée de l'homme de pique";
const EPEE_COEUR = "Épée de l'homme de cœur";
const EPEE_CARREAU = "Épée de l'homme de carreau";

/** Règles propres à « Reflets mortels » (numéros de paragraphes du livre papier). */
export default {
  startingItems: STARTER_KIT,

  // « Consulte l'ordinateur » : l'écran du livre propose plusieurs suites.
  computer: [
    {
      match: 'p. 49',
      image: 'images/e9782014613377_i0020.jpg',
      nexts: [
        { identifier: '42', condition: MIMI },
        { identifier: '27' },
        { identifier: '43', condition: ERIC },
      ],
    },
    {
      match: 'p. 99',
      image: 'images/e9782014613377_i0030.jpg',
      nexts: [
        { identifier: '47', condition: LETTRE_CODEE },
        { identifier: '46' },
        { identifier: '131' },
        { identifier: '134' },
        { identifier: '132' },
      ],
    },
  ],

  // « Note-le sur ton inventaire » : objets à emporter (un seul ou un choix).
  inventory: {
    20: { choose: [ETIQUETTE_DE_LA_VESTE] },
    22: { choose: [ETIQUETTE_DE_LA_VESTE] },
    26: { choose: [LETTRE_CODEE] },
    30: { choose: [LETTRE_CODEE] },
    52: { choose: [LIVRE_DE_LEPINE] },
    72: { choose: [LIVRE_DE_LEPINE] },
    191: { choose: [LAISSEZ_PASSER] },
    206: { choose: [LAISSEZ_PASSER] },
    212: { choose: [BRASSARD_TREFLE, BRASSARD_COEUR] },
    215: { choose: [EPEE_PIQUE, EPEE_COEUR, EPEE_CARREAU] },
  },

  // « Si tu possèdes … » : suite réservée à qui a l'objet (paragraphe → suite → objet).
  owns: {
    55: { 64: LIVRE_DE_LEPINE },
    187: { 202: ETIQUETTE_DE_LA_VESTE },
    197: { 198: LAISSEZ_PASSER },
    226: { 231: EPEE_CARREAU, 210: EPEE_PIQUE, 216: EPEE_COEUR },
  },

  // Paragraphes où l'aventure s'arrête et où il faut recommencer.
  dead: [
    '5', '13', '42', '43', '84', '94', '102', '103', '111', '121', '127', '129', '130', '133',
    '163', '179', '183', '186', '190', '196', '201', '205', '211', '218', '220', '221', '222',
  ],
  // Mentionnent « recommence » sans être une mort.
  notDead: ['215'],
};
