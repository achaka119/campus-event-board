import { appendFile, mkdir } from 'node:fs/promises';

export function logger(req, res) {

    const start = Date.now();
    const time = new Date().toISOString();

    res.on('finish', async () => {

        const duration = Date.now() - start;

        const log = `[${time}] ${req.method} ${req.url} ${res.statusCode} ${duration}ms`;

        console.log(log);

        try {
            await mkdir('./logs', { recursive: true });

            await appendFile(
                './logs/requests.log',
                log + '\n'
            );

        } catch (error) {
            console.error('Logging error:', error);
        }
    });
}