import React, { useState, useEffect } from 'react';
import { MenuItem } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';
import { getFoodImageUrl } from '../services/foodImages';
import {
  ChefHat,
  Plus,
  Edit2,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  TrendingUp,
  Package,
  Layers,
  ArrowUpDown,
  RefreshCw,
} from 'lucide-react';

interface CookMenuManagerProps {
  onShowToast: (type: 'success' | 'warning' | 'error' | 'info', title: string, desc?: string) => void;
}

const CATEGORIES = [
  'Pakistani',
  'Burgers',
  'Snacks',
  'Chinese',
  'Drinks',
  'Fast Food',
  'Breakfast',
  'Desserts',
];

export const CookMenuManager: React.FC<CookMenuManagerProps> = ({ onShowToast }) => {
  const { user, canManageMenu } = useAuth();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Modal States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<MenuItem | null>(null);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Pakistani');
  const [formPrice, setFormPrice] = useState('350');
  const [formStock, setFormStock] = useState('20');
  const [formDescription, setFormDescription] = useState('');
  const [formAvailable, setFormAvailable] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const res = await api.menu.getMenu();
      setMenu(res.menu);
    } catch (err: any) {
      onShowToast('error', 'Failed to fetch menu', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const openAddModal = () => {
    setFormName('');
    setFormCategory('Pakistani');
    setFormPrice('250');
    setFormStock('15');
    setFormDescription('');
    setFormAvailable(true);
    setIsAddOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormPrice(String(item.price));
    setFormStock(String(item.stock));
    setFormDescription(item.description);
    setFormAvailable(item.isAvailable);
    setIsEditOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPrice || !formStock) {
      onShowToast('warning', 'Missing required fields', 'Please enter dish name, price, and stock.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.menu.createItem({
        name: formName.trim(),
        category: formCategory,
        price: Number(formPrice),
        stock: Number(formStock),
        description: formDescription.trim(),
      });
      onShowToast('success', 'Dish added successfully', `Added "${res.item.name}" to menu.`);
      setIsAddOpen(false);
      await fetchMenu();
    } catch (err: any) {
      onShowToast('error', 'Failed to add dish', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      setSubmitting(true);
      const res = await api.menu.updateItem(editingItem.id, {
        name: formName.trim(),
        category: formCategory,
        price: Number(formPrice),
        stock: Number(formStock),
        description: formDescription.trim(),
        isAvailable: formAvailable,
      });
      onShowToast('success', 'Menu dish updated', `Changes saved for "${res.item.name}".`);
      setIsEditOpen(false);
      setEditingItem(null);
      await fetchMenu();
    } catch (err: any) {
      onShowToast('error', 'Update failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirmItem) return;
    try {
      setSubmitting(true);
      await api.menu.deleteItem(deleteConfirmItem.id);
      onShowToast('success', 'Dish deleted', `"${deleteConfirmItem.name}" has been removed from menu.`);
      setDeleteConfirmItem(null);
      await fetchMenu();
    } catch (err: any) {
      onShowToast('error', 'Deletion failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStock = async (id: number, delta: number) => {
    try {
      const res = await api.menu.adjustStock(id, delta);
      setMenu((prev) =>
        prev.map((item) => (item.id === id ? { ...item, stock: res.stock } : item))
      );
      onShowToast(
        'info',
        'Stock Updated',
        `Adjusted portion inventory to ${res.stock}.`
      );
    } catch (err: any) {
      onShowToast('error', 'Stock update failed', err.message);
    }
  };

  // RBAC Access Control Guard
  if (!canManageMenu) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white rounded-3xl border border-rose-200 shadow-sm text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
          <ChefHat className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-stone-900">
          Cook & Staff Menu Studio Protected (RBAC)
        </h2>
        <p className="text-xs text-stone-600 leading-relaxed">
          This portal allows cafeteria cooks and cafeteria managers to add dishes, adjust live inventory stock, and update menu prices.
          Your current session is: <strong className="text-zinc-900">{user ? user.role : 'Guest / Unauthenticated'}</strong>.
        </p>

      </div>
    );
  }

  // Filtered menu
  const filteredMenu = menu.filter((item) => {
    const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const totalStockCount = menu.reduce((sum, item) => sum + item.stock, 0);
  const lowStockCount = menu.filter((item) => item.stock > 0 && item.stock <= 5).length;
  const outOfStockCount = menu.filter((item) => item.stock === 0).length;

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header & Metrics */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
              Cook & Kitchen Staff Portal
            </span>
            <span className="text-xs text-stone-500 font-medium">RBAC Authorized</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight mt-1">
            Menu Studio & Live Stock Management
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Securely add, modify, price, and adjust cafeteria dish inventory in real-time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchMenu}
            className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors"
            title="Refresh Menu Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Dish</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="text-xs font-medium text-stone-500">Total Menu Items</div>
          <div className="text-2xl font-black text-stone-900 mt-1">{menu.length}</div>
          <div className="text-[11px] text-stone-400 mt-0.5">Dishes registered</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="text-xs font-medium text-stone-500">Total Portions in Kitchen</div>
          <div className="text-2xl font-black text-zinc-900 mt-1">{totalStockCount}</div>
          <div className="text-[11px] text-stone-400 mt-0.5">Across all categories</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="text-xs font-medium text-amber-700">Low Stock Alert (&le; 5)</div>
          <div className="text-2xl font-black text-amber-800 mt-1">{lowStockCount}</div>
          <div className="text-[11px] text-stone-400 mt-0.5">Needs prep soon</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <div className="text-xs font-medium text-rose-700">Out of Stock</div>
          <div className="text-2xl font-black text-rose-800 mt-1">{outOfStockCount}</div>
          <div className="text-[11px] text-stone-400 mt-0.5">Disabled for order</div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter dishes by name or category..."
            className="w-full pl-10 pr-4 py-2 bg-stone-50 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-hidden focus:border-amber-600 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                categoryFilter === cat
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Table / List */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold">
                <th className="py-3.5 px-4">Dish Details</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4 text-center">Live Stock</th>
                <th className="py-3.5 px-4">Quick Adjust</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400 font-medium">
                    Loading kitchen dishes...
                  </td>
                </tr>
              ) : filteredMenu.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500 font-medium">
                    No dishes found matching your query.
                  </td>
                </tr>
              ) : (
                filteredMenu.map((item) => {
                  const isOut = item.stock <= 0;
                  const isLow = item.stock > 0 && item.stock <= 5;

                  return (
                    <tr key={item.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={getFoodImageUrl(item.name, item.category, item.image)}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover bg-zinc-100 shrink-0 border border-zinc-200"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80';
                            }}
                          />
                          <div>
                            <div className="font-bold text-stone-900 text-sm">{item.name}</div>
                            <div className="text-[11px] text-stone-500 line-clamp-1 max-w-xs">
                              {item.description}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 font-medium text-[11px]">
                          {item.category}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-bold text-stone-900 text-sm">
                          Rs. {item.price}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                            isOut
                              ? 'bg-rose-100 text-rose-800'
                              : isLow
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {item.stock} portions
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleQuickStock(item.id, -5)}
                            disabled={item.stock < 5}
                            className="px-2 py-1 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-[11px] disabled:opacity-40"
                            title="Deduct 5 portions"
                          >
                            -5
                          </button>
                          <button
                            onClick={() => handleQuickStock(item.id, -1)}
                            disabled={item.stock <= 0}
                            className="px-2 py-1 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-[11px] disabled:opacity-40"
                            title="Deduct 1 portion"
                          >
                            -1
                          </button>
                          <button
                            onClick={() => handleQuickStock(item.id, 1)}
                            className="px-2 py-1 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-[11px]"
                            title="Add 1 portion"
                          >
                            +1
                          </button>
                          <button
                            onClick={() => handleQuickStock(item.id, 5)}
                            className="px-2 py-1 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-[11px]"
                            title="Add 5 portions"
                          >
                            +5
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                            title="Edit dish details"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmItem(item)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                            title="Delete dish from menu"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Dish Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add New Dish to Menu"
        subtitle="Staff RBAC: Add a dish to today's active university cafeteria menu."
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Dish Name *</label>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g., Mutton Karahi Special"
              required
              className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-amber-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Category *</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-amber-600 bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Price (Rs.) *</label>
              <input
                type="number"
                value={formPrice}
                onChange={(e) => setFormPrice(e.target.value)}
                min="1"
                required
                className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-amber-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Initial Stock Portions *</label>
              <input
                type="number"
                value={formStock}
                onChange={(e) => setFormStock(e.target.value)}
                min="0"
                required
                className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-amber-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Availability</label>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="checkbox"
                  id="addAvailable"
                  checked={formAvailable}
                  onChange={(e) => setFormAvailable(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
                />
                <label htmlFor="addAvailable" className="text-stone-700 font-medium">
                  Active for ordering
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Description / Ingredients</label>
            <textarea
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Fresh slow-cooked with basmati rice, saffron, and traditional spices."
              rows={3}
              className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-amber-600"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-amber-600 text-white font-bold hover:bg-amber-700 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Add Dish'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Dish Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setEditingItem(null);
        }}
        title={`Edit "${editingItem?.name}"`}
        subtitle="Update dish details, pricing, and live inventory stock."
      >
        <form onSubmit={handleUpdate} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Dish Name *</label>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              required
              className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-amber-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Category *</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-amber-600 bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Price (Rs.) *</label>
              <input
                type="number"
                value={formPrice}
                onChange={(e) => setFormPrice(e.target.value)}
                min="1"
                required
                className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-amber-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Stock Portions *</label>
              <input
                type="number"
                value={formStock}
                onChange={(e) => setFormStock(e.target.value)}
                min="0"
                required
                className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-amber-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Availability</label>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="checkbox"
                  id="editAvailable"
                  checked={formAvailable}
                  onChange={(e) => setFormAvailable(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500 w-4 h-4"
                />
                <label htmlFor="editAvailable" className="text-stone-700 font-medium">
                  Active for ordering
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Description</label>
            <textarea
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              rows={3}
              className="w-full p-2.5 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:border-amber-600"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={() => {
                setIsEditOpen(false);
                setEditingItem(null);
              }}
              className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-amber-600 text-white font-bold hover:bg-amber-700 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmItem}
        onClose={() => setDeleteConfirmItem(null)}
        title="Confirm Dish Deletion"
        subtitle="This item will be removed from the active cafeteria menu."
      >
        <div className="space-y-4 text-xs">
          <p className="text-stone-600">
            Are you sure you want to delete{' '}
            <strong className="text-stone-900">"{deleteConfirmItem?.name}"</strong>? This will
            permanently remove it from the menu database.
          </p>

          <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={() => setDeleteConfirmItem(null)}
              className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Deleting...' : 'Delete Dish'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
