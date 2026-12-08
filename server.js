import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { faker } from '@faker-js/faker';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 9999;

app.use(express.static(path.join(__dirname, 'public')));

let unreadMessages = [];

function generateMessage() {
    return {
        id: uuidv4(),
        from: faker.internet.email(),
        subject: faker.lorem.sentence(3),
        body: faker.lorem.paragraph(),
        received: Math.floor(Date.now() / 1000) - Math.floor(Math.random() * 3600),
    };
}

setInterval(() => {
    if (Math.random() > 0.4) {
        unreadMessages.push(generateMessage());
    }
}, 4000);

unreadMessages = Array.from({ length: 3 }, () => generateMessage());

app.get('/messages/unread', (req, res) => {
    const messages = [...unreadMessages];
    unreadMessages = [];
    res.json({
        status: 'ok',
        timestamp: Math.floor(Date.now() / 1000),
        messages,
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
