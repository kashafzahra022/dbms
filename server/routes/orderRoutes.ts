import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  getQueue,
  updateOrderStatus,
  cancelOrder,
} from '../controllers/orderController';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// Public: View live queue status
router.get('/queue', getQueue);

// Authenticated: User placing and viewing their orders
router.post('/', requireAuth, createOrder);
router.get('/my', requireAuth, getMyOrders);
router.post('/:token/cancel', requireAuth, cancelOrder);

// Staff / Management: Cook and Admin kitchen view & order advancement
router.get('/all', requireAuth, requireRole(['Cook', 'Admin', 'Faculty']), getAllOrders);
router.patch('/:token/status', requireAuth, requireRole(['Cook', 'Admin']), updateOrderStatus);

export default router;
