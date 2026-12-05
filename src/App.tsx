import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { NotificationToast, ToastMessage } from './components/NotificationToast';
import { HomeView } from './pages/HomeView';
import { MenuView } from './pages/MenuView';
import { CookMenuManager } from './pages/CookMenuManager';
import { CartView } from './pages/CartView';
import { OrdersView } from './pages/OrdersView';
import { KitchenQueueView } from './pages/KitchenQueueView';
import { AuthView } from './pages/AuthView';
import { CartItem, MenuItem } from './types';
import { BrandMark } from './components/BrandMark';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Cart state stored locally per user
  const getCartStorageKey = () => (user ? `cb_cart_${user.enrollment}` : 'cb_cart_guest');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('cb_cart_guest');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Reload user cart when user changes
  useEffect(() => {
    if (!user) {
      setCart([]);
      return;
    }
    try {
      const saved = localStorage.getItem(getCartStorageKey());
      setCart(saved ? JSON.parse(saved) : []);
    } catch {
      setCart([]);
    }
  }, [user?.enrollment]);

  // Persist cart
  useEffect(() => {
    if (user) {
      localStorage.setItem(getCartStorageKey(), JSON.stringify(cart));
    }
  }, [cart, user?.enrollment]);

  const showToast = (
    type: 'success' | 'warning' | 'error' | 'info',
    title: string,
    description?: string
  ) => {
    const id = 'toast_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const handleAddToCart = (item: MenuItem, qty: number = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, category: item.category, qty }];
    });
    showToast('success', 'Added to Tray', `${item.name} added.`);
  };

  const handleUpdateQty = (id: number, delta: number) => {
    setCart((prev) => {
      const target = prev.find((i) => i.id === id);
      if (!target) return prev;
      const nextQty = target.qty + delta;
      if (nextQty <= 0) {
        return prev.filter((i) => i.id !== id);
      }
      return prev.map((i) => (i.id === id ? { ...i, qty: nextQty } : i));
    });
  };

  const handleClearCart = () => {
    setCart([]);
    if (user) {
      localStorage.removeItem(getCartStorageKey());
    }
    showToast('info', 'Cart Cleared', 'All items removed.');
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f4ed] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-zinc-200 border-t-zinc-900 animate-spin" />
      </div>
    );
  }

  // Enforce Login Gate: if not authenticated, access to all features is blocked
  if (!user) {
    return (
      <>
        <NotificationToast
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
        <AuthView onShowToast={showToast} />
      </>
    );
  }

  const cartItemCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-[#f7f4ed] text-[#243b53] flex flex-col font-sans selection:bg-[#102a43] selection:text-white">
      {/* Toast Notifier */}
      <NotificationToast
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      {/* Main Streamlined Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cartItemCount}
      />

      {/* Body View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {currentTab === 'home' && (
          <HomeView
            onNavigate={(tab) => {
              setCurrentTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAuth={() => {}}
          />
        )}

        {currentTab === 'menu' && (
          <MenuView
            onAddToCart={handleAddToCart}
            cartItems={cart}
            onOpenCookStudio={() => setCurrentTab('cook-menu')}
          />
        )}

        {currentTab === 'cook-menu' && <CookMenuManager onShowToast={showToast} />}

        {(currentTab === 'queue' || currentTab === 'kitchen-queue') && (
          <KitchenQueueView onShowToast={showToast} />
        )}

        {currentTab === 'cart' && (
          <CartView
            cart={cart}
            onUpdateQty={handleUpdateQty}
            onClearCart={handleClearCart}
            onOrderPlaced={(token) => {
              if (token === 'menu_redirect') {
                setCurrentTab('menu');
              } else {
                setCurrentTab('orders');
              }
            }}
            onOpenAuth={() => {}}
            onShowToast={showToast}
          />
        )}

        {currentTab === 'orders' && (
          <OrdersView onShowToast={showToast} onOpenAuth={() => {}} />
        )}
      </main>

      {/* Clean Modern Minimalist Footer */}
      <footer className="border-t border-zinc-200/80 bg-white text-zinc-500 text-xs py-10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-zinc-100">
            <div className="flex items-center gap-2.5">
              <div>
                <BrandMark compact />
                <span className="text-zinc-400 text-xs ml-2">University Cafeteria Management</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-500">
              <span>Breakfast: 08:00 – 11:30</span>
              <span>Lunch & Grill: 12:00 – 17:00</span>
              <span>Evening: 17:00 – 21:00</span>
              <span>Ground Floor, Student Center</span>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-zinc-400 text-[11px]">
            <div>&copy; {new Date().getFullYear()} Bahria Table. University Cafeteria & Kitchen Management.</div>
            <div>Full-Stack TypeScript &bull; RBAC Protected &bull; Faculty Priority Lane</div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
