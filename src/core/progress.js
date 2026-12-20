import { readItem, removeItem, writeItem } from './storage';

// Même clé et même format qu'avant la refonte : les sauvegardes existantes restent valides.
const storageKey = (key) => `progress--${key}`;

export const getProgress = (key) => readItem(storageKey(key)) || '1';

export const setProgress = (key, id) => writeItem(storageKey(key), String(id));

export const clearProgress = (key) => removeItem(storageKey(key));
