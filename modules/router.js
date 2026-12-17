import { readFile } from 'node:fs/promises';
import { getAll, getById, create } from './storage.js';

function validateEvent(data) {

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return 'Event must be an object';
    }

    if (typeof data.title !== 'string' || !data.title.trim()) {
        return 'Title is required';
    }

    if (typeof data.location !== 'string' || !data.location.trim()) {
        return 'Location is required';
    }

    if (typeof data.category !== 'string' || !data.category.trim()) {
        return 'Category is required';
    }

    if (typeof data.date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
        return 'Date must be YYYY-MM-DD';
    }

    const date = new Date(data.date);

    if (isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== data.date) {
        return 'Invalid date';
    }

    if (!Number.isInteger(data.capacity) || data.capacity <= 0) {
        return 'Capacity must be a positive integer';
    }

    if (typeof data.isFree !== 'boolean') {
        return 'isFree must be true or false';
    }

    return null;
}

export async function router(req, res) {

    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    const method = req.method;

    if (method === 'GET' && path === '/') {
        const html = await readFile('./public/index.html');

        res.writeHead(200, { 'Content-Type': 'text/html' });
        return res.end(html);
    }

    if (method === 'GET' && path === '/style.css') {
        const css = await readFile('./public/style.css');

        res.writeHead(200, { 'Content-Type': 'text/css' });
        return res.end(css);
    }

    if (method === 'GET' && path === '/app.js') {
        const js = await readFile('./public/app.js');

        res.writeHead(200, {
            'Content-Type': 'text/javascript'
        });
        return res.end(js);
    }

    if (method === 'GET' && path === '/api/events') {
        let events = await getAll();

        const category = url.searchParams.get('category');

        if (category !== null) {
            events = events.filter(event =>
                event.category.toLowerCase() === category.toLowerCase()
            );
        }

        res.writeHead(200, {
            'Content-Type': 'application/json'
        });

        return res.end(JSON.stringify(events));
    }

    if (method === 'GET' && /^\/api\/events\/[^/]+$/.test(path)) {
        const id = path.split('/')[3];

        const event = await getById(id);

        if (!event) {
            res.writeHead(404, {
                'Content-Type': 'application/json'
            });

            return res.end(JSON.stringify({
                error: 'Event not found'
            }));
        }

        res.writeHead(200, {
            'Content-Type': 'application/json'
        });

        return res.end(JSON.stringify(event));
    }

    // Create a new event
if (method === 'POST' && path === '/api/events') {

    let body = '';

    req.setEncoding('utf-8');

    for await (const chunk of req) {
        body += chunk;
    }

    let data;

    try {
        data = JSON.parse(body);
    } catch {
        res.writeHead(400, {
            'Content-Type': 'application/json'
        });

        return res.end(JSON.stringify({
            error: 'Invalid JSON'
        }));
    }

    const error = validateEvent(data);

    if (error) {
        res.writeHead(400, {
            'Content-Type': 'application/json'
        });

        return res.end(JSON.stringify({
            error: error
        }));
    }

    const newEvent = await create({
        title: data.title.trim(),
        date: data.date,
        location: data.location.trim(),
        category: data.category.trim(),
        capacity: data.capacity,
        isFree: data.isFree
    });

    res.writeHead(201, {
        'Content-Type': 'application/json'
    });

    return res.end(JSON.stringify(newEvent));
}

// Method not allowed
if (path === '/api/events') {

    res.writeHead(405, {
        'Content-Type': 'application/json',
        'Allow': 'GET, POST'
    });

    return res.end(JSON.stringify({
        error: 'Method Not Allowed'
    }));
}

if (/^\/api\/events\/[^/]+$/.test(path)) {

    res.writeHead(405, {
        'Content-Type': 'application/json',
        'Allow': 'GET'
    });

    return res.end(JSON.stringify({
        error: 'Method Not Allowed'
    }));
}

    if (path.startsWith('/api')) {
        res.writeHead(404, {
            'Content-Type': 'application/json'
        });

        return res.end(JSON.stringify({
            error: 'API route not found'
        }));
    }

    res.writeHead(404, {
        'Content-Type': 'text/html'
    });

    res.end('<h1>404 - Not Found</h1>');
}