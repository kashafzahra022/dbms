import React, { useState, useEffect } from 'react';
import { MenuItem, CartItem } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getFoodImageUrl } from '../services/foodImages';
import {
  Search,
  Plus,
  Minus,
  Check,
  ChefHat,
  Filter,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';

interface MenuViewProps {
  onAddToCart: (item: MenuItem, qty?: number) => void;
  cartItems: CartItem[];
  onOpenCookStudio: () => void;
}

const CATEGORIES = [
  'All',
  'Pakistani',
  'Burgers',
  'Snacks',
  'Chinese',
  'Drinks',
  'Fast Food',
  'Breakfast',
  'Desserts',
];

export const MenuView: React.FC<MenuViewProps> = ({
  onAddToCart,
  cartItems,
  onOpenCookStudio,
}) => {
  const { canManageMenu } = useAuth();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [addedItemMap, setAddedItemMap] = useState<Record<number, boolean>>({});

  const fetchMenu = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.menu.getMenu(selectedCategory, searchQuery);
      setMenu(res.menu);
    } catch (err: any) {
      setError(err.message || 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, [selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMenu();
  };

  const handleAdd = (item: MenuItem) => {
    onAddToCart(item, 1);
    setAddedItemMap((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedItemMap((prev) => ({ ...prev, [item.id]: false }));
    }, 1200);
  };

  const getCartQuantity = (id: number) => {
    const found = cartItems.find((c) => c.id === id);
    return found ? found.qty : 0;
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header & Cook Studio action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Cafeteria Food Menu
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Browse today's available meals, beverages, and quick bites prepared fresh daily.
          </p>
        </div>

        {canManageMenu && (
          <button
            onClick={onOpenCookStudio}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors shadow-xs self-start sm:self-auto"
          >
            <span>Open Menu Studio</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-white p-3.5 rounded-2xl border border-zinc-200/80 shadow-xs">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chicken biryani, chai, burgers..."
            className="w-full pl-10 pr-24 py-2 bg-zinc-50 rounded-xl border border-zinc-200 text-xs sm:text-sm text-zinc-900 focus:outline-hidden focus:border-zinc-900 focus:bg-white transition-colors"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-zinc-900 text-white rounded-lg text-xs font-medium hover:bg-zinc-800"
          >
            Search
          </button>
        </form>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-zinc-900 text-white shadow-xs'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
          <button onClick={fetchMenu} className="underline font-semibold ml-2">
            Retry
          </button>
        </div>
      )}

      {/* Menu Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-56 bg-stone-200/70 rounded-2xl" />
          ))}
        </div>
      ) : menu.length === 0 ? (
        <div className="text-center py-16 bg-stone-50 rounded-3xl border border-dashed border-stone-300">
          <Filter className="w-10 h-10 text-stone-300 mx-auto mb-3" />
          <p className="text-base font-semibold text-stone-700">No dishes match your criteria</p>
          <p className="text-xs text-stone-500 mt-1">
            Try adjusting your search terms or selecting a different category.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {menu.map((item) => {
            const inCartQty = getCartQuantity(item.id);
            const isOutOfStock = item.stock <= 0 || !item.isAvailable;
            const remainingStock = item.stock;
            const isAdded = addedItemMap[item.id];
            const imageUrl = getFoodImageUrl(item.name, item.category, item.image);

            return (
              <div
                key={item.id}
                className={`group flex flex-col justify-between rounded-2xl bg-white border border-zinc-200/80 shadow-xs hover:border-zinc-300 hover:shadow-md transition-all overflow-hidden ${
                  isOutOfStock ? 'opacity-65 bg-zinc-50/70' : ''
                }`}
              >
                {/* Authentic Food Photo */}
                <div className="relative aspect-16/10 w-full bg-zinc-100 overflow-hidden">
                  <img
                    src={imageUrl}
                    alt={item.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80';
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-white/95 backdrop-blur-xs text-zinc-800 shadow-xs border border-zinc-200/50 uppercase tracking-wider">
                      {item.category}
                    </span>
                  </div>
                  {isOutOfStock && (
                    <div className="absolute inset-0 bg-zinc-900/50 backdrop-blur-[1px] flex items-center justify-center">
                      <span className="px-3 py-1 rounded-lg bg-zinc-900 text-white text-xs font-semibold shadow-xs">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Details */}
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-zinc-900 leading-snug">
                        {item.name}
                      </h3>
                      <span className="text-sm font-bold text-zinc-900 whitespace-nowrap">
                        Rs. {item.price}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">
                      {item.description || 'Freshly made in the campus kitchen according to quality food standards.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                    <div className="text-xs">
                      {isOutOfStock ? (
                        <span className="font-medium text-rose-600">Out of Stock</span>
                      ) : remainingStock <= 5 ? (
                        <span className="font-medium text-amber-700">
                          Only {remainingStock} left
                        </span>
                      ) : (
                        <span className="text-zinc-400">{remainingStock} available</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isOutOfStock ? (
                        <button
                          disabled
                          className="px-3 py-1.5 rounded-xl bg-zinc-100 text-zinc-400 text-xs font-medium cursor-not-allowed"
                        >
                          Unavailable
                        </button>
                      ) : (
                        <button
                          onClick={() => handleAdd(item)}
                          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all active:scale-95 ${
                            isAdded
                              ? 'bg-emerald-600 text-white'
                              : 'bg-zinc-900 text-white hover:bg-zinc-800'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add {inCartQty > 0 ? `(${inCartQty})` : ''}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
