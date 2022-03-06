const getKey = (key) => `progress--${key}`;

export const getProgress = (key) => {
    const progress = localStorage.getItem(getKey(key));
    return progress || "1";
};

export const setProgress = (key, progress) => {
    localStorage.setItem(getKey(key), progress);
};
