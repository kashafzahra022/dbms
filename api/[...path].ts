import cors from 'cors';
import express, { Request, Response } from 'express';
import { authMiddleware } from '../server/middleware/auth';
import { db } from '../server/db/database';
import apiRouter from '../server/routes/index';

const app = express();
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map((origin) => origin.trim())
  : true;

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(authMiddleware);
app.use('/api', apiRouter);

let databaseInitialization: Promise<void> | undefined;

export default async function handler(req: Request, res: Response): Promise<void> {
  databaseInitialization ||= db.initialize();
  await databaseInitialization;

  if (db.getStorageType() !== 'mongodb') {
    res.status(503).json({
      success: false,
      error: 'Backend database is unavailable. Configure MONGODB_URI in the Vercel project settings.',
    });
    return;
  }

  app(req, res);
}
