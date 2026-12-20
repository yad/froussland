// Accès sécurisé à localStorage : il peut lever une exception (navigation privée,
// stockage plein, cookies bloqués) et ne doit jamais faire planter la lecture.

export const readItem = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeItem = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Pas de sauvegarde possible : on continue sans.
  }
};

export const removeItem = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // idem
  }
};
