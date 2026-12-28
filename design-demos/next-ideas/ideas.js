import { paint } from './look.js';
import './opening.js';
import './court.js';
import './dna.js';

const root = document.documentElement, button = document.querySelector('#theme');
button.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'; button.textContent = root.dataset.theme === 'light' ? 'Dark' : 'Light'; paint(); });
paint();
document.fonts?.ready.then(paint);
