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
    localStorage.setItem(key, JSON.stringify(Array.from(inventory)));
};
