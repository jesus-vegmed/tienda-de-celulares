import { writable } from 'svelte/store';
import { browser } from '$app/environment';

const initialTheme = browser ? (localStorage.getItem('theme') || 'light') : 'light';
export const theme = writable(initialTheme);

if (browser) {
    theme.subscribe(val => {
        localStorage.setItem('theme', val);
        if (val === 'dark') {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    });
}
