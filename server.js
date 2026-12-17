import http from 'node:http';

import { router } from './modules/router.js';
import { logger } from './modules/logger.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {

    logger(req, res);

    try {

        await router(req, res);

    } catch (error) {

        console.error(error);

        if (!res.headersSent) {
            res.writeHead(500, {
                'Content-Type': 'application/json'
            });

            res.end(JSON.stringify({
                error: 'Internal Server Error'
            }));
        } else {
            res.destroy();
        }
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});