import MessagesPage from './app.js';
import './style.css';

document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('.root');
    const app = new MessagesPage(root);
    app.init();
});