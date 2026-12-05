import { Router } from 'express';
import { login, register, getCurrentUser, listUsers } from '../controllers/authController';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.get('/me', requireAuth, getCurrentUser);
router.get('/users', requireAuth, requireRole(['Admin']), listUsers);

export default router;
