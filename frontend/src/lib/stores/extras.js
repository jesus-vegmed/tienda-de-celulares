import { writable } from 'svelte/store';
import { browser } from '$app/environment';

const initialWishlist = browser ? JSON.parse(localStorage.getItem('wishlist') || '[]') : [];
export const wishlist = writable(initialWishlist);

wishlist.subscribe(value => {
    if (browser) localStorage.setItem('wishlist', JSON.stringify(value));
});

export const wishlistActions = {
    toggle: (product) => {
        wishlist.update(items => {
            const exists = items.find(i => i.id === product.id);
            if (exists) return items.filter(i => i.id !== product.id);
            return [...items, product];
        });
    }
};

const initialCompare = browser ? JSON.parse(localStorage.getItem('compare') || '[]') : [];
export const compare = writable(initialCompare);

compare.subscribe(value => {
    if (browser) localStorage.setItem('compare', JSON.stringify(value));
});

export const compareActions = {
    add: (product) => {
        compare.update(items => {
            if (items.find(i => i.id === product.id)) return items;
            if (items.length >= 3) {
                alert('Solo puedes comparar hasta 3 productos.');
                return items;
            }
            return [...items, product];
        });
    },
    remove: (id) => {
        compare.update(items => items.filter(i => i.id !== id));
    },
    clear: () => compare.set([])
};
