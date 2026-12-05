import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { authMiddleware } from './server/middleware/auth';
import apiRouter from './server/routes/index';
import { db } from './server/db/database';

async function startServer() {
  await db.initialize();
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((origin) => origin.trim())
    : true;

  // Middleware
  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json());
  app.use(authMiddleware);

  // Mount API endpoints
  app.use('/api', apiRouter);

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bahria Table server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
