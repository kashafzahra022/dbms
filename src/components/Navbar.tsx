import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, LogOut, ChevronDown } from 'lucide-react';
import { UserRole } from '../types';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  cartCount: number;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  cartCount,
}) => {
  const { user, canManageMenu, logout } = useAuth();
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const getRoleBadgeStyle = (role?: UserRole) => {
    switch (role) {
      case 'Cook':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Admin':
        return 'bg-[#102a43] text-white border-[#102a43]';
      case 'Faculty':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      default:
        return 'bg-[#f7f4ed] text-[#243b53] border-[#d9c9a3]';
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#d9c9a3]/70 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <div
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 cursor-pointer select-none"
          >
            <BrandMark />
          </div>

          {/* Streamlined Nav Links - Clean text without icon bloat */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => onSelectTab('home')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                currentTab === 'home'
                  ? 'bg-[#102a43] text-white font-semibold'
                  : 'text-[#486581] hover:text-[#102a43] hover:bg-[#f7f4ed]'
              }`}
            >
              Home
            </button>

            <button
              onClick={() => onSelectTab('menu')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                currentTab === 'menu'
                  ? 'bg-[#102a43] text-white font-semibold'
                  : 'text-[#486581] hover:text-[#102a43] hover:bg-[#f7f4ed]'
              }`}
            >
              Menu
            </button>

            {/* Cook / Admin Menu Management link */}
            {canManageMenu && (
              <button
                onClick={() => onSelectTab('cook-menu')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  currentTab === 'cook-menu'
                    ? 'bg-[#102a43] text-white font-semibold'
                    : 'text-[#486581] hover:text-[#102a43] hover:bg-[#f7f4ed]'
                }`}
              >
                Menu Studio
              </button>
            )}

            {/* Single Unified Queue link */}
            <button
              onClick={() => onSelectTab('queue')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                currentTab === 'queue' || currentTab === 'kitchen-queue'
                  ? 'bg-[#102a43] text-white font-semibold'
                  : 'text-[#486581] hover:text-[#102a43] hover:bg-[#f7f4ed]'
              }`}
            >
              Queue
            </button>

            <button
              onClick={() => onSelectTab('orders')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                currentTab === 'orders'
                  ? 'bg-[#102a43] text-white font-semibold'
                  : 'text-[#486581] hover:text-[#102a43] hover:bg-[#f7f4ed]'
              }`}
            >
              Orders
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Active Session Display in Right Corner */}
            {user && (
              <div
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f7f4ed] border border-[#d9c9a3]/70 text-xs text-[#486581] select-none"
                title={`Logged in as ${user.name} (${user.role} - ${user.enrollment})`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-zinc-400 font-normal hidden lg:inline">Active Session:</span>
                <span className="font-semibold text-zinc-800 truncate max-w-[110px] md:max-w-[150px] lg:max-w-[180px]">
                  {user.name}
                </span>
              </div>
            )}

            {/* Cart Button */}
            <button
              onClick={() => onSelectTab('cart')}
              className="relative p-2 rounded-xl border border-[#d9c9a3] text-[#102a43] hover:bg-[#f7f4ed] hover:text-[#0b1f33] transition-colors"
              title="View Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#b88724] text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User & Role Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-xl border transition-colors ${getRoleBadgeStyle(
                  user?.role
                )}`}
                title="Account & Role Switcher"
              >
                <span className="font-semibold">{user ? user.role : 'Guest'}</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#d9c9a3] p-2 z-50">
                  <div className="px-3 py-2 border-b border-zinc-100">
                    <div className="text-xs font-semibold text-zinc-900 truncate">
                      {user?.name || 'User'}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {user?.enrollment}
                    </div>
                  </div>

                  <div className="pt-1 border-t border-zinc-100">
                    <button
                      onClick={() => {
                        setShowRoleMenu(false);
                        logout();
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg flex items-center justify-between transition-colors font-medium"
                    >
                      <span>Sign Out</span>
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Direct Logout Button */}
            <button
              onClick={logout}
              className="p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Bar - Streamlined, no icon clutter */}
      <div className="md:hidden flex items-center justify-around border-t border-zinc-100 bg-zinc-50/90 py-2 px-2 text-xs font-medium text-zinc-600">
        <button
          onClick={() => onSelectTab('home')}
          className={`px-3 py-1.5 rounded-lg ${
            currentTab === 'home' ? 'text-[#102a43] font-bold bg-white shadow-xs' : ''
          }`}
        >
          Home
        </button>
        <button
          onClick={() => onSelectTab('menu')}
          className={`px-3 py-1.5 rounded-lg ${
            currentTab === 'menu' ? 'text-[#102a43] font-bold bg-white shadow-xs' : ''
          }`}
        >
          Menu
        </button>
        {canManageMenu && (
          <button
            onClick={() => onSelectTab('cook-menu')}
            className={`px-3 py-1.5 rounded-lg ${
              currentTab === 'cook-menu' ? 'text-[#102a43] font-bold bg-white shadow-xs' : ''
            }`}
          >
            Studio
          </button>
        )}
        <button
          onClick={() => onSelectTab('queue')}
          className={`px-3 py-1.5 rounded-lg ${
            currentTab === 'queue' || currentTab === 'kitchen-queue'
              ? 'text-[#102a43] font-bold bg-white shadow-xs'
              : ''
          }`}
        >
          Queue
        </button>
        <button
          onClick={() => onSelectTab('orders')}
          className={`px-3 py-1.5 rounded-lg ${
            currentTab === 'orders' ? 'text-[#102a43] font-bold bg-white shadow-xs' : ''
          }`}
        >
          Orders
        </button>
      </div>
    </header>
  );
};
