import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import eventRoutes from './routes/events.js';
import ticketRoutes from './routes/tickets.js';

const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));

export function createApp({ beforeApi } = {}) {
  const app = express();

  // Needed behind a hosting proxy so rate limits see the visitor's IP.
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

  app.use(
    helmet({
      // The QR image is a data: URL, and the camera preview uses blob:.
      contentSecurityPolicy: {
        directives: { imgSrc: ["'self'", 'data:', 'blob:'], mediaSrc: ["'self'", 'blob:'] },
      },
    })
  );
  app.use(express.json({ limit: '20kb' }));

  if (beforeApi) app.use('/api', beforeApi);

  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/tickets', ticketRoutes);
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

  // In production the same server also serves the built website.
  if (existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: clientDist }));
  }

  app.use((error, req, res, next) => {
    if (error.name === 'CastError') return res.status(404).json({ error: 'Not found.' });
    const status = error.status ?? 500;
    if (status === 500) console.error(error);
    res.status(status).json({ error: status === 500 ? 'Something went wrong on the server.' : error.message });
  });

  return app;
}
