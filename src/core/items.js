// Illustration associée à chaque objet de l'inventaire (null = pas d'image pour l'instant).
const itemImages = {
  Tazer: '/images/e9782014613377_i0008.jpg',
  'Bombe au poivre': '/images/e9782014613377_i0007.jpg',
  'Téléphone portable': '/images/e9782014613377_i0006.jpg',
  Électropass: '/images/e9782014613377_i0005.jpg',

  'Étiquette de la veste': '/images/e9782014613377_i0017.jpg',
  'Lettre codée': '/images/e9782014613377_i0018.jpg',
  'Livre de Lépine': null,
  'Laissez-passer': '/images/e9782014613377_i0041.jpg',
  'Brassard trèfle': null,
  'Brassard cœur': null,
  "Épée de l'homme de pique": null,
  "Épée de l'homme de cœur": null,
  "Épée de l'homme de carreau": null,

  'Échantillon de la pâtisserie': null,
  'Échantillon du hangar': null,
  Bocal: null,
  'Tube à essai': null,
  'Trousseau de clefs': null,
  'Lettre du bureau': null,
  'Boîte à outils': null,
  'Blanquette de veau': null,
  'Crochet de fer': null,
};

export const getItemImage = (item) => itemImages[item] ?? null;
