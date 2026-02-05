import { writable } from 'svelte/store';
import { browser } from '$app/environment';

const initialCart = browser ? JSON.parse(localStorage.getItem('cart') || '[]') : [];

export const cart = writable(initialCart);

cart.subscribe(value => {
    if (browser) {
        localStorage.setItem('cart', JSON.stringify(value));
    }
});

export const cartActions = {
    add: (product, variant = null) => {
        cart.update(items => {
            const variantId = variant ? variant.id : null;
            const existing = items.find(item => item.id === product.id && item.variantId === variantId);

            if (existing) {
                return items.map(item =>
                    (item.id === product.id && item.variantId === variantId)
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [...items, {
                ...product,
                variantId,
                variantName: variant ? `${variant.ram} / ${variant.storage}` : null,
                price: variant ? (parseFloat(product.price) + parseFloat(variant.additional_price)) : product.price,
                quantity: 1
            }];
        });
    },
    remove: (productId, variantId = null) => {
        cart.update(items => items.filter(item => !(item.id === productId && item.variantId === variantId)));
    },
    clear: () => cart.set([]),
    updateQuantity: (productId, variantId, quantity) => {
        cart.update(items => items.map(item =>
            (item.id === productId && item.variantId === variantId)
                ? { ...item, quantity: Math.max(1, quantity) }
                : item
        ));
    }
};
