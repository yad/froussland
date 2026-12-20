import { readItem, removeItem, writeItem } from './storage';

// Même clé et même format qu'avant la refonte : les sauvegardes existantes restent valides.
const storageKey = (key) => `inventory--${key}`;

export const getInventory = (key) => {
  const raw = readItem(storageKey(key));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveInventory = (key, items) =>
  writeItem(storageKey(key), JSON.stringify(Array.from(new Set(items))));

export const clearInventory = (key) => removeItem(storageKey(key));
