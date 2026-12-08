import MessagesPage from './js/app.js';
import './style.css';

document.addEventListener('DOMContentLoaded', () => {
    const app = new MessagesPage(document.body);
    app.init();
});