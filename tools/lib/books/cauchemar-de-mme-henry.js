import { HIDDEN } from '../enhance.js';
import { STARTER_KIT } from './common.js';

const ECHANTILLON_PATISSERIE = 'Échantillon de la pâtisserie';
const ECHANTILLON_HANGAR = 'Échantillon du hangar';
const BOCAL = 'Bocal';
const TUBE_A_ESSAI = 'Tube à essai';
const TROUSSEAU_DE_CLEFS = 'Trousseau de clefs';
const LETTRE_DU_BUREAU = 'Lettre du bureau';
const BOITE_A_OUTILS = 'Boîte à outils';
const BLANQUETTE_DE_VEAU = 'Blanquette de veau';
const CROCHET_DE_FER = 'Crochet de fer';
const BOMBE_AU_POIVRE = 'Bombe au poivre';

/** Règles propres au « Cauchemar de Mme Henry » (numéros de paragraphes du livre papier). */
export default {
  startingItems: STARTER_KIT,

  // « Consulte l'ordinateur » : l'écran du livre propose plusieurs suites.
  computer: [
    {
      match: 'p. 45',
      image: 'images/e9782014613360_i0018.jpg',
      nexts: [{ identifier: '47' }, { identifier: '31' }, { identifier: '16' }, { identifier: '25' }],
    },
    {
      match: 'p. 63',
      image: 'images/e9782014613360_i0025.jpg',
      nexts: [{ identifier: '51' }, { identifier: '62' }, { identifier: '57' }, { identifier: '72' }],
    },
    {
      match: 'p. 111',
      image: 'images/e9782014613360_i0032.jpg',
      nexts: [{ identifier: '138' }, { identifier: '131' }, { identifier: '156' }],
    },
    {
      match: 'p. 135',
      image: 'images/e9782014613360_i0039.jpg',
      nexts: [{ identifier: '193' }, { identifier: '208' }, { identifier: '202' }],
    },
  ],

  // « Note-le sur ton inventaire » : objets à emporter, ou objet perdu.
  inventory: {
    40: { choose: [ECHANTILLON_PATISSERIE] },
    46: { choose: [ECHANTILLON_PATISSERIE] },
    43: { choose: [ECHANTILLON_HANGAR] },
    71: { choose: [BOCAL] },
    76: { choose: [TUBE_A_ESSAI] },
    121: { choose: [TROUSSEAU_DE_CLEFS] },
    135: { choose: [LETTRE_DU_BUREAU] },
    146: { choose: [BOITE_A_OUTILS] },
    152: { choose: [BLANQUETTE_DE_VEAU] },
    159: { choose: [CROCHET_DE_FER] },
    224: { remove: [BOMBE_AU_POIVRE] },
  },

  // « Si tu possèdes … » : suite réservée à qui a l'objet (paragraphe → suite → objet).
  owns: {
    21: { 7: ECHANTILLON_HANGAR },
    28: { 14: ECHANTILLON_HANGAR },
    33: { 45: ECHANTILLON_PATISSERIE },
    39: { 6: ECHANTILLON_PATISSERIE },
    50: { 56: BOCAL },
    71: { 49: TUBE_A_ESSAI },
    76: { 55: BOCAL },
    128: { 153: BOITE_A_OUTILS },
    138: { 143: CROCHET_DE_FER },
    164: { 141: BLANQUETTE_DE_VEAU },
    197: { 205: LETTRE_DU_BUREAU },
    206: { 205: LETTRE_DU_BUREAU },
  },

  // Paragraphes où l'aventure s'arrête et où il faut recommencer.
  dead: [
    '32', '80', '86', '90', '96', '102', '103', '104', '105', '151', '165', '181', '200', '204',
    '210', '212', '216', '219', '220', '223', '225', '229', '230', '236', '238',
  ],

  // Coquilles de l'epub (le texte est corrigé avant l'analyse des « va au »).
  textFixes: [{ from: 'va au 11. i tu préfères', to: 'va au 11. Si tu préfères' }],

  // Suite à saisir au clavier : le numéro n'est pas écrit dans le livre.
  hidden: {
    // Même énigme (numéro de la borne de l'attaque) aux quatre endroits où le livre la pose.
    173: [{ identifier: '185', condition: HIDDEN }],
    175: [{ identifier: '185', condition: HIDDEN }],
    184: [{ identifier: '185', condition: HIDDEN }],
    186: [{ identifier: '185', condition: HIDDEN }],
  },
};
