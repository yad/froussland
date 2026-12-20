/** Erreur de génération : le message dit quoi corriger (livre, paragraphe, texte). */
export class GeneratorError extends Error {
  constructor(message) {
    super(message);
    this.name = 'GeneratorError';
  }
}

export const silentLogger = { log() {}, warn() {} };
