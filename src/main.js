import './style.css';
import { Game } from './Game.js';

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    game.init();
});
