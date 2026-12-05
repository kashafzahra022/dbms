import { Router } from 'express';
import {
  getMenu,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  adjustStock,
} from '../controllers/menuController';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// Public: View all menu items
router.get('/', getMenu);
router.get('/:id', getMenuItem);

// RBAC Protected: Cook and Admin can securely manage menu items and stock
router.post('/', requireAuth, requireRole(['Cook', 'Admin']), createMenuItem);
router.put('/:id', requireAuth, requireRole(['Cook', 'Admin']), updateMenuItem);
router.delete('/:id', requireAuth, requireRole(['Cook', 'Admin']), deleteMenuItem);
router.patch('/:id/stock', requireAuth, requireRole(['Cook', 'Admin']), adjustStock);

export default router;
