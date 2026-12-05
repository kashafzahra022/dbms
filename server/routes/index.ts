import { Router } from 'express';
import authRoutes from './authRoutes';
import menuRoutes from './menuRoutes';
import orderRoutes from './orderRoutes';
import { CAMPUS_PAYMENT_ACCOUNTS, USER_ROLES } from '../config/constants';
import { db } from '../db/database';

const apiRouter = Router();

apiRouter.get('/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Bahria Table University Cafeteria Engine',
    database: db.getStorageType(),
    databaseName: db.getDatabaseName(),
    timestamp: new Date().toISOString(),
  });
});

apiRouter.get('/config', (req, res) => {
  res.json({
    paymentAccounts: CAMPUS_PAYMENT_ACCOUNTS,
    roles: USER_ROLES,
  });
});

apiRouter.use('/auth', authRoutes);
apiRouter.use('/menu', menuRoutes);
apiRouter.use('/orders', orderRoutes);

export default apiRouter;
