import { readFile, writeFile } from 'node:fs/promises';

const filePath = './data/events.json';

export async function getAll() {
    try {
        const data = await readFile(filePath, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            await writeFile(filePath, '[]');
            return [];
        }

        throw error;
    }
}

export async function getById(id) {
    const events = await getAll();

    return events.find(event => event.id === Number(id));
}

export async function create(data) {
    const events = await getAll();

    const newEvent = {
        ...data,
        id: Math.max(0, ...events.map(event => event.id)) + 1
    };

    events.push(newEvent);

    await writeFile(filePath, JSON.stringify(events, null, 2));

    return newEvent;
}