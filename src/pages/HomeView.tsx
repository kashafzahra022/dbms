import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ArrowRight } from 'lucide-react';

interface HomeViewProps {
  onNavigate: (tab: string) => void;
  onOpenAuth: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const { user, canManageMenu, isFaculty } = useAuth();

  return (
    <div className="space-y-10 pb-16">
      {/* Sleek Minimalist Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[#102a43] text-white p-8 sm:p-12 shadow-xs">
        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium tracking-wide text-zinc-300">
            <span>University Dining System</span>
            <span>&bull;</span>
            <span className="text-emerald-400 font-medium flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Live Kitchen Service
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            Order ahead. Skip the wait. <br />
            <span className="text-[#e9b949] font-normal">Fresh meals crafted daily.</span>
          </h1>

          <p className="text-zinc-300 text-sm sm:text-base leading-relaxed max-w-2xl font-normal">
            Pre-order freshly prepared dishes, follow kitchen preparation in real-time, and arrive when your ticket is called.
            {isFaculty && ' Faculty Priority is active on your account for expedited preparation.'}
          </p>

          {/* Quick Metrics / Times */}
          <div className="flex flex-wrap gap-2 pt-1 text-xs text-zinc-300">
            <span className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 font-medium">
              Standard Queue: ~15 min
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 font-medium">
              Faculty Priority: ~6 min
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 font-medium">
              Campus Delivery: Faculty & Admin
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3">
            <button
              onClick={() => onNavigate('menu')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e9b949] text-[#102a43] font-semibold text-xs hover:bg-[#f3cc68] transition-colors shadow-xs"
            >
              <span>Explore Food Menu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {canManageMenu ? (
              <button
                onClick={() => onNavigate('cook-menu')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0b1f33] text-[#f7f4ed] border border-[#486581] font-medium text-xs hover:bg-[#173f61] transition-colors"
              >
                <span>Open Menu Studio</span>
              </button>
            ) : (
              <button
                onClick={() => onNavigate('queue')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0b1f33] text-[#f7f4ed] border border-[#486581] font-medium text-xs hover:bg-[#173f61] transition-colors"
              >
                <span>Live Kitchen Queue</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Role Notice Card if Cook or Admin */}
      {canManageMenu && (
        <section className="p-5 rounded-2xl bg-white border border-zinc-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div>
            <h3 className="font-semibold text-zinc-900 text-sm">
              Staff Menu & Inventory Management ({user?.role})
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              You have access to add items, modify prices, update live stock quantities, and manage kitchen tickets.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigate('cook-menu')}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors"
            >
              Manage Menu
            </button>
            <button
              onClick={() => onNavigate('queue')}
              className="px-3.5 py-2 rounded-xl bg-zinc-100 text-zinc-800 text-xs font-medium hover:bg-zinc-200 transition-colors"
            >
              Kitchen Queue
            </button>
          </div>
        </section>
      )}

      {/* Feature Highlights Grid - Clean minimal layout, no icon clutter */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-xs flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Daily Kitchen
            </span>
            <h3 className="text-sm font-semibold text-zinc-900">50+ Hot Fresh Dishes</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Authentic Biryani, Karahi, burgers, noodles, shakes, and breakfast parathas.
            </p>
          </div>
          <button
            onClick={() => onNavigate('menu')}
            className="mt-4 text-xs font-semibold text-zinc-900 hover:text-zinc-600 inline-flex items-center gap-1"
          >
            <span>View menu</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-xs flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Real-Time
            </span>
            <h3 className="text-sm font-semibold text-zinc-900">Live Ticket Queue</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Track live kitchen stages from confirmation through cooking to counter collection.
            </p>
          </div>
          <button
            onClick={() => onNavigate('queue')}
            className="mt-4 text-xs font-semibold text-zinc-900 hover:text-zinc-600 inline-flex items-center gap-1"
          >
            <span>Check queue</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-xs flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Expedited
            </span>
            <h3 className="text-sm font-semibold text-zinc-900">Faculty Priority</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Expedited preparation target (~6 min) with automated priority kitchen placement.
            </p>
          </div>
          <button
            onClick={() => onNavigate('queue')}
            className="mt-4 text-xs font-semibold text-zinc-900 hover:text-zinc-600 inline-flex items-center gap-1"
          >
            <span>Priority status</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-zinc-200/80 shadow-xs flex flex-col justify-between">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              On Campus
            </span>
            <h3 className="text-sm font-semibold text-zinc-900">Desk Delivery</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Direct delivery to university department rooms for Faculty and Administrative staff.
            </p>
          </div>
          <div className="mt-4 text-[11px] text-zinc-400 font-medium">
            Available for Faculty & Admin
          </div>
        </div>
      </section>

      {/* Redesigned Campus Dining Guide - Generous Spacing & High Readability */}
      <section className="p-8 sm:p-10 rounded-3xl bg-white border border-zinc-200/80 shadow-xs space-y-10">
        <div className="max-w-2xl space-y-2">
          <div className="inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold bg-zinc-100 text-zinc-700 uppercase tracking-wider">
            Dining Guide
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
            How Campus Pre-Ordering Works
          </h2>
          <p className="text-sm text-zinc-500 leading-relaxed">
            A transparent 3-step workflow designed to eliminate long cafeteria lines and ensure your meal is ready the moment you arrive.
          </p>
        </div>

        {/* 3 Step Lifecycle with Generous Spacing */}
        <div className="grid md:grid-cols-3 gap-8 md:gap-10 pt-2 border-t border-zinc-100">
          <div className="space-y-3.5">
            <div className="w-8 h-8 rounded-xl bg-zinc-900 text-white font-semibold text-xs flex items-center justify-center shadow-xs">
              1
            </div>
            <h3 className="text-base font-semibold text-zinc-900">
              Select Dishes & Dining Option
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
              Explore freshly cooked items with live stock counts. Choose between Quick Counter Pickup, Seated Dining, or Faculty Desk Delivery.
            </p>
            <div className="pt-2 text-xs font-medium text-zinc-600">
              Tip: Customize spice and notes in the cart before placing your order.
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="w-8 h-8 rounded-xl bg-zinc-900 text-white font-semibold text-xs flex items-center justify-center shadow-xs">
              2
            </div>
            <h3 className="text-base font-semibold text-zinc-900">
              Kitchen Prepares in Real-Time
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
              Chefs receive tickets instantly on kitchen screens. Track real-time progress as your order advances from Confirmed to Cooking.
            </p>
            <div className="pt-2 text-xs font-medium text-emerald-700">
              Faculty Priority: Expedited kitchen target of ~6 minutes.
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="w-8 h-8 rounded-xl bg-zinc-900 text-white font-semibold text-xs flex items-center justify-center shadow-xs">
              3
            </div>
            <h3 className="text-base font-semibold text-zinc-900">
              Prompt Pickup Without the Queue
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
              Arrive at the pickup counter once your ticket status turns Ready. Simply show your token number to collect your piping-hot meal.
            </p>
            <div className="pt-2 text-xs font-medium text-zinc-600">
              Desk orders: Delivered directly to faculty department doors.
            </div>
          </div>
        </div>

        {/* Helpful Dining Reminders */}
        <div className="pt-8 border-t border-zinc-100 grid sm:grid-cols-3 gap-6 text-xs text-zinc-600">
          <div className="space-y-1">
            <div className="font-semibold text-zinc-900">Peak Hours (12:30 - 1:45 PM)</div>
            <p className="text-zinc-500 leading-relaxed">
              Order 15 minutes before your class break ends to bypass lunchtime rush hour.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-semibold text-zinc-900">Digital Token Display</div>
            <p className="text-zinc-500 leading-relaxed">
              Have your order ticket (e.g. CB-101) open in your Orders tab for instant scanning.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-semibold text-zinc-900">Payment Modes</div>
            <p className="text-zinc-500 leading-relaxed">
              Pay at counter with cash or pay instantly with Easypaisa / JazzCash digital transfer.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
