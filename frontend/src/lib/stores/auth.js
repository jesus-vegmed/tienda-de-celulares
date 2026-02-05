import { writable } from 'svelte/store';
import { browser } from '$app/environment';

const initialUser = browser ? JSON.parse(localStorage.getItem('user') || 'null') : null;
const initialToken = browser ? localStorage.getItem('token') : null;

export const user = writable(initialUser);
export const token = writable(initialToken);

export const authActions = {
    login: (userData, jwt) => {
        user.set(userData);
        token.set(jwt);
        if (browser) {
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('token', jwt);
        }
    },
    logout: () => {
        user.set(null);
        token.set(null);
        if (browser) {
            localStorage.removeItem('user');
            localStorage.removeItem('token');
        }
    }
};
