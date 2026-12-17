import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

export function createApp(config) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({
    origin(origin, callback) {
      const allowed = [config.clientOrigin, ...(process.env.ADDITIONAL_CLIENT_ORIGINS || '').split(',').map((value) => value.trim()).filter(Boolean)];
      callback(null, allowed.includes(origin));
    },
  }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
