import { Response } from 'express';
import { db, OrderRecord, OrderItem } from '../db/database';
import { AuthenticatedRequest } from '../middleware/auth';
import { DELIVERY_CHARGE, SERVICE_TIERS } from '../config/constants';

export async function createOrder(req: AuthenticatedRequest, res: Response): Promise<void> {
  const user = req.user;
  if (!user) {
    res.status(401).json({ success: false, error: 'Authentication required to place an order.' });
    return;
  }

  const {
    items,
    orderType = 'Pickup',
    serviceTier = 'Standard',
    paymentMethod = 'Cash',
    onlineProvider,
    senderAccount,
    amountSent,
    deliveryAddress,
    specialInstructions,
  } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ success: false, error: 'Cart is empty. Please add items to your order.' });
    return;
  }

  // Delivery check
  if (orderType === 'Delivery' && user.role !== 'Admin' && user.role !== 'Faculty') {
    res.status(403).json({
      success: false,
      error: 'Campus room delivery is exclusively available for Faculty and Admin staff.',
    });
    return;
  }

  // Verify stock
  const sanitizedItems: OrderItem[] = [];
  let subtotal = 0;

  for (const item of items) {
    const menuItem = db.findMenuItem(Number(item.id));
    if (!menuItem) {
      res.status(400).json({ success: false, error: `Item with ID ${item.id} not found.` });
      return;
    }

    const qty = Math.max(1, Math.floor(Number(item.qty) || 1));
    if (menuItem.stock < qty) {
      res.status(400).json({
        success: false,
        error: `Insufficient stock for "${menuItem.name}". Only ${menuItem.stock} remaining.`,
      });
      return;
    }

    sanitizedItems.push({
      id: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      qty,
    });
    subtotal += menuItem.price * qty;
  }

  // Determine priority: Faculty members automatically receive Faculty Priority Lane
  const isFaculty = user.role === 'Faculty';
  const effectiveTier = isFaculty ? 'Faculty Priority' : 'Standard';
  const tierConfig = isFaculty ? SERVICE_TIERS.FacultyPriority : SERVICE_TIERS.Standard;

  const deliveryCost = orderType === 'Delivery' ? DELIVERY_CHARGE : 0;
  const serviceCharge = tierConfig.charge;
  const grandTotal = subtotal + serviceCharge + deliveryCost;

  // Deduct stock
  for (const it of sanitizedItems) {
    await db.adjustStock(it.id, -it.qty);
  }

  const now = new Date();
  const estimatedReady = new Date(now.getTime() + tierConfig.timeMinutes * 60000);
  const existingOrders = db.getOrders();
  const token = `CB-${String(existingOrders.length + 1).padStart(3, '0')}`;

  const newOrder: OrderRecord = {
    token,
    userId: user.id,
    userEnrollment: user.enrollment,
    userName: user.name,
    userRole: user.role,
    items: sanitizedItems,
    orderType,
    serviceTier: effectiveTier,
    isFacultyPriority: isFaculty,
    status: 0, // Order Placed
    deliveryAddress: orderType === 'Delivery' ? deliveryAddress || 'Campus Office' : undefined,
    specialInstructions: specialInstructions ? String(specialInstructions).trim() : undefined,
    placedTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    estimatedReadyTime: estimatedReady.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    subtotal,
    serviceCharge,
    deliveryCharge: deliveryCost,
    total: grandTotal,
    paymentMethod,
    onlineProvider: paymentMethod === 'Online' ? onlineProvider : null,
    senderAccount: paymentMethod === 'Online' ? senderAccount : null,
    amountSent: paymentMethod === 'Online' ? Number(amountSent) || grandTotal : null,
    paymentVerified: paymentMethod === 'Cash' || (paymentMethod === 'Online' && Number(amountSent) === grandTotal),
    deliveryConfirmed: false,
    pickupConfirmed: false,
    cancelled: false,
    createdAt: now.toISOString(),
  };

  await db.addOrder(newOrder);

  res.status(201).json({
    success: true,
    message: `Order #${token} placed successfully!`,
    order: newOrder,
  });
}

export function getMyOrders(req: AuthenticatedRequest, res: Response): void {
  const user = req.user;
  if (!user) {
    res.status(401).json({ success: false, error: 'Authentication required.' });
    return;
  }

  const myOrders = db.getOrders().filter((o) => o.userId === user.id);

  res.json({
    success: true,
    count: myOrders.length,
    orders: myOrders,
  });
}

export function getAllOrders(req: AuthenticatedRequest, res: Response): void {
  const { status, type } = req.query;
  let orders = db.getOrders();

  if (status !== undefined && status !== 'all') {
    orders = orders.filter((o) => String(o.status) === String(status));
  }

  if (type && typeof type === 'string' && type !== 'all') {
    orders = orders.filter((o) => o.orderType.toLowerCase() === type.toLowerCase());
  }

  res.json({
    success: true,
    count: orders.length,
    orders,
  });
}

export function getQueue(req: AuthenticatedRequest, res: Response): void {
  const activeOrders = db
    .getOrders()
    .filter((o) => !o.cancelled && typeof o.status === 'number' && o.status >= 0 && o.status <= 3)
    .sort((a, b) => {
      const aFac = a.isFacultyPriority || a.userRole === 'Faculty' || a.serviceTier === 'Faculty Priority' ? 1 : 0;
      const bFac = b.isFacultyPriority || b.userRole === 'Faculty' || b.serviceTier === 'Faculty Priority' ? 1 : 0;
      if (bFac !== aFac) return bFac - aFac;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

  const stats = {
    facultyPriority: activeOrders.filter((o) => o.isFacultyPriority || o.userRole === 'Faculty' || o.serviceTier === 'Faculty Priority').length,
    standard: activeOrders.filter((o) => !(o.isFacultyPriority || o.userRole === 'Faculty' || o.serviceTier === 'Faculty Priority')).length,
    total: activeOrders.length,
  };

  res.json({
    success: true,
    stats,
    queue: activeOrders.map((o) => ({
      token: o.token,
      userName: o.userName,
      userRole: o.userRole,
      orderType: o.orderType,
      serviceTier: o.serviceTier,
      isFacultyPriority: Boolean(o.isFacultyPriority || o.userRole === 'Faculty' || o.serviceTier === 'Faculty Priority'),
      status: o.status,
      deliveryAddress: o.deliveryAddress,
      placedTime: o.placedTime,
      estimatedReadyTime: o.estimatedReadyTime,
      itemCount: o.items.reduce((s, i) => s + i.qty, 0),
    })),
  });
}

export async function updateOrderStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const token = req.params.token;
  const { status } = req.body;

  if (!token) {
    res.status(400).json({ success: false, error: 'Order token is required.' });
    return;
  }

  const order = db.findOrderByToken(token);
  if (!order) {
    res.status(404).json({ success: false, error: 'Order not found.' });
    return;
  }

  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const updates: Partial<OrderRecord> = { status };

  if (status === 1) updates.confirmedTime = nowTime;
  if (status === 2) updates.preparingTime = nowTime;
  if (status === 3) updates.readyTime = nowTime;
  if (status === 4) {
    updates.pickedUpTime = nowTime;
    updates.pickupConfirmed = true;
  }
  if (status === 5) updates.outForDeliveryTime = nowTime;
  if (status === 6) {
    updates.deliveredTime = nowTime;
    updates.deliveryConfirmed = true;
  }

  const updatedOrder = await db.updateOrder(token, updates);

  res.json({
    success: true,
    message: `Order #${token} status updated to step ${status}.`,
    order: updatedOrder,
  });
}

export async function cancelOrder(req: AuthenticatedRequest, res: Response): Promise<void> {
  const token = req.params.token;
  const { reason } = req.body;

  const order = db.findOrderByToken(token);
  if (!order) {
    res.status(404).json({ success: false, error: 'Order not found.' });
    return;
  }

  const user = req.user;
  const isStaff = user?.role === 'Cook' || user?.role === 'Admin';
  const isOwner = user?.id === order.userId;

  if (!isStaff && !isOwner) {
    res.status(403).json({ success: false, error: 'Not authorized to cancel this order.' });
    return;
  }

  if (!isStaff && typeof order.status === 'number' && order.status >= 3) {
    res.status(400).json({
      success: false,
      error: 'Order is already ready or in transit and cannot be cancelled.',
    });
    return;
  }

  // Restore inventory
  for (const item of order.items) {
    await db.adjustStock(item.id, item.qty);
  }

  const updated = await db.updateOrder(token, {
    cancelled: true,
    status: 'cancelled',
    cancelledReason: reason || 'Cancelled by user/staff',
  });

  res.json({
    success: true,
    message: `Order #${token} cancelled. Stock restored to kitchen inventory.`,
    order: updated,
  });
}
