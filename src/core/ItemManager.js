const defaultInventory = [
    "Tazer",
    "Bombe au poivre",
    "Téléphone portable",
    "Électropass"
];

export const getInventory = (key) => {
    const save = localStorage.getItem(key);
    return save ? JSON.parse(save) : defaultInventory;
};

export const addItem = (key, item) => {
    const inventory = getInventory(key);
    const items = new Set(inventory);
    items.add(item);
    localStorage.setItem(key, JSON.stringify(Array.from(items)));
};

export const removeItems = (key, itemsToRemove) => {
    const inventory = getInventory(key);
    const items = new Set(inventory);
    itemsToRemove.forEach((itemToRemove) => {
        items.delete(itemToRemove);
    });
    localStorage.setItem(key, JSON.stringify(Array.from(items)));
};
