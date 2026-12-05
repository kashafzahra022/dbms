import { Response } from 'express';
import { db, MenuItemRecord } from '../db/database';
import { AuthenticatedRequest } from '../middleware/auth';

export function getMenu(req: AuthenticatedRequest, res: Response): void {
  const { category, search } = req.query;
  let menu = db.getMenu();

  if (category && typeof category === 'string' && category !== 'All') {
    menu = menu.filter((item) => item.category.toLowerCase() === category.toLowerCase());
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    menu = menu.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }

  res.json({
    success: true,
    total: menu.length,
    menu,
  });
}

export function getMenuItem(req: AuthenticatedRequest, res: Response): void {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ success: false, error: 'Invalid menu item ID.' });
    return;
  }

  const item = db.findMenuItem(id);
  if (!item) {
    res.status(404).json({ success: false, error: 'Menu item not found.' });
    return;
  }

  res.json({ success: true, item });
}

export async function createMenuItem(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { name, category, price, stock, description, image } = req.body;

  if (!name || !category || price === undefined || stock === undefined) {
    res.status(400).json({
      success: false,
      error: 'Name, category, price, and stock are required fields.',
    });
    return;
  }

  const numPrice = Number(price);
  const numStock = Number(stock);

  if (isNaN(numPrice) || numPrice <= 0) {
    res.status(400).json({ success: false, error: 'Price must be a valid positive number.' });
    return;
  }

  if (isNaN(numStock) || numStock < 0) {
    res.status(400).json({ success: false, error: 'Stock must be a non-negative integer.' });
    return;
  }

  const existingMenu = db.getMenu();
  const nextId = existingMenu.length > 0 ? Math.max(...existingMenu.map((m) => m.id)) + 1 : 1;

  const newItem: MenuItemRecord = {
    id: nextId,
    name: name.trim(),
    category: category.trim(),
    price: Math.round(numPrice),
    stock: Math.floor(numStock),
    description: (description || '').trim(),
    isAvailable: numStock > 0,
    image: image ? image.trim() : undefined,
  };

  await db.addMenuItem(newItem);

  res.status(201).json({
    success: true,
    message: `Menu item "${newItem.name}" added successfully!`,
    item: newItem,
  });
}

export async function updateMenuItem(req: AuthenticatedRequest, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ success: false, error: 'Invalid menu item ID.' });
    return;
  }

  const existing = db.findMenuItem(id);
  if (!existing) {
    res.status(404).json({ success: false, error: 'Menu item not found.' });
    return;
  }

  const updates: Partial<MenuItemRecord> = {};
  if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
  if (req.body.category !== undefined) updates.category = String(req.body.category).trim();
  if (req.body.description !== undefined) updates.description = String(req.body.description).trim();
  if (req.body.image !== undefined) updates.image = String(req.body.image).trim();
  if (req.body.isAvailable !== undefined) updates.isAvailable = Boolean(req.body.isAvailable);

  if (req.body.price !== undefined) {
    const p = Number(req.body.price);
    if (isNaN(p) || p <= 0) {
      res.status(400).json({ success: false, error: 'Price must be a positive number.' });
      return;
    }
    updates.price = Math.round(p);
  }

  if (req.body.stock !== undefined) {
    const s = Number(req.body.stock);
    if (isNaN(s) || s < 0) {
      res.status(400).json({ success: false, error: 'Stock must be a non-negative number.' });
      return;
    }
    updates.stock = Math.floor(s);
    if (updates.isAvailable === undefined) {
      updates.isAvailable = s > 0;
    }
  }

  const updated = await db.updateMenuItem(id, updates);

  res.json({
    success: true,
    message: `Menu item "${updated?.name}" updated successfully.`,
    item: updated,
  });
}

export async function deleteMenuItem(req: AuthenticatedRequest, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ success: false, error: 'Invalid menu item ID.' });
    return;
  }

  const existing = db.findMenuItem(id);
  if (!existing) {
    res.status(404).json({ success: false, error: 'Menu item not found.' });
    return;
  }

  await db.deleteMenuItem(id);

  res.json({
    success: true,
    message: `Menu item "${existing.name}" removed from cafeteria menu.`,
  });
}

export async function adjustStock(req: AuthenticatedRequest, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  const { delta, newStock } = req.body;

  if (isNaN(id)) {
    res.status(400).json({ success: false, error: 'Invalid menu item ID.' });
    return;
  }

  const item = db.findMenuItem(id);
  if (!item) {
    res.status(404).json({ success: false, error: 'Menu item not found.' });
    return;
  }

  if (newStock !== undefined) {
    const s = Number(newStock);
    if (isNaN(s) || s < 0) {
      res.status(400).json({ success: false, error: 'Stock value must be non-negative.' });
      return;
    }
    await db.updateMenuItem(id, { stock: Math.floor(s), isAvailable: s > 0 });
    res.json({ success: true, stock: Math.floor(s), item: db.findMenuItem(id) });
    return;
  }

  if (delta !== undefined) {
    const d = Number(delta);
    if (isNaN(d)) {
      res.status(400).json({ success: false, error: 'Delta must be a number.' });
      return;
    }
    const updatedStock = await db.adjustStock(id, d);
    res.json({ success: true, stock: updatedStock, item: db.findMenuItem(id) });
    return;
  }

  res.status(400).json({ success: false, error: 'Either delta or newStock must be provided.' });
}
