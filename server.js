import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { faker, fakerRU } from '@faker-js/faker';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 9999;

app.use(express.static(path.join(__dirname, 'public')));
app.use(cors());

let unreadMessages = [];

const TRANSLIT = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e',
    'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
    'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
    'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
    'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
};

function translit(str) {
    return str.toLowerCase().split('').map(ch => TRANSLIT[ch] ?? ch).join('');
}

const RU_DOMAINS = ['yandex.ru', 'mail.ru', 'gmail.com', 'inbox.ru', 'bk.ru', 'list.ru', 'rambler.ru'];

function russianEmail() {
    const first = fakerRU.person.firstName();
    const last = fakerRU.person.lastName();
    return `${translit(first)}.${translit(last)}@${faker.helpers.arrayElement(RU_DOMAINS)}`;
}

function generateMessage() {
    const useRu = faker.helpers.maybe(() => true, { likelihood: 90 });
    const locale = useRu ? fakerRU : faker;

    return {
        id: uuidv4(),
        from: useRu ? russianEmail() : faker.internet.email(),
        subject: locale.lorem.sentence(3),
        body: locale.lorem.paragraph(),
        received: Math.floor(Date.now() / 1000),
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
