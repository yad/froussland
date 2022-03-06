const defaultInventory = [
    "Tazer",
    "Bombe au poivre",
    "Téléphone portable",
    "Électropass"
];

const getKey = (key) => `inventory--${key}`;

export const getInventory = (key) => {
    const save = localStorage.getItem(getKey(key));
    return save ? JSON.parse(save) : defaultInventory;
};

export const addItem = (key, item) => {
    const inventory = getInventory(key);
    const items = new Set(inventory);
    items.add(item);
    localStorage.setItem(getKey(key), JSON.stringify(Array.from(items)));
};

export const removeItems = (key, itemsToRemove) => {
    const inventory = getInventory(key);
    const items = new Set(inventory);
    itemsToRemove.forEach((itemToRemove) => {
        items.delete(itemToRemove);
    });
    localStorage.setItem(getKey(key), JSON.stringify(Array.from(items)));
};
