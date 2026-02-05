import { writable } from 'svelte/store';

export const toasts = writable([]);

export const addToast = (message, type = 'info') => {
    const id = Date.now();
    toasts.update(all => [{ id, message, type }, ...all]);
    setTimeout(() => {
        toasts.update(all => all.filter(t => t.id !== id));
    }, 4000);
};
