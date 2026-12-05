import React, { useState, useEffect } from 'react';
import { Order, QueueStat } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import {
  Clock,
  CheckCircle2,
  ChefHat,
  RefreshCw,
  XCircle,
  GraduationCap,
  Sparkles,
  ClipboardList,
} from 'lucide-react';

interface KitchenQueueViewProps {
  onShowToast: (type: 'success' | 'warning' | 'error' | 'info', title: string, desc?: string) => void;
}

export const KitchenQueueView: React.FC<KitchenQueueViewProps> = ({ onShowToast }) => {
  const { canManageKitchen } = useAuth();
  const [queueOrders, setQueueOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<QueueStat>({ standard: 0, facultyPriority: 0, total: 0 });
  const [loading, setLoading] = useState<boolean>(true);
  const [filterTier, setFilterTier] = useState<string>('all');

  const fetchQueue = async () => {
    try {
      setLoading(true);
      if (canManageKitchen) {
        // Fetch all orders for kitchen management
        const res = await api.orders.getAllOrders();
        // Kitchen shows active tickets (statuses 0, 1, 2, 3, 5)
        const active = res.orders.filter(
          (o) => !o.cancelled && typeof o.status === 'number' && o.status <= 5
        );
        // Sort faculty priority first
        active.sort((a, b) => {
          const aPri = a.isFacultyPriority || a.serviceTier === 'Faculty Priority' ? 1 : 0;
          const bPri = b.isFacultyPriority || b.serviceTier === 'Faculty Priority' ? 1 : 0;
          return bPri - aPri;
        });

        setQueueOrders(active);

        const facultyCount = active.filter(
          (o) => o.isFacultyPriority || o.serviceTier === 'Faculty Priority' || o.userRole === 'Faculty'
        ).length;

        setStats({
          standard: active.length - facultyCount,
          facultyPriority: facultyCount,
          total: active.length,
        });
      } else {
        // Public queue
        const res = await api.orders.getQueue();
        setStats(res.stats);
        setQueueOrders(res.queue as any);
      }
    } catch (err: any) {
      onShowToast('error', 'Failed to load queue', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 15000);
    return () => clearInterval(interval);
  }, [canManageKitchen]);

  const handleAdvanceStatus = async (token: string, nextStatus: number) => {
    try {
      await api.orders.updateStatus(token, nextStatus);
      onShowToast('success', 'Status Updated', `Order #${token} moved to step ${nextStatus}.`);
      await fetchQueue();
    } catch (err: any) {
      onShowToast('error', 'Failed to update order', err.message);
    }
  };

  const handleCancelKitchen = async (token: string) => {
    if (!confirm(`Cancel and refund order #${token}?`)) return;
    try {
      await api.orders.cancelOrder(token, 'Cancelled by kitchen staff');
      onShowToast('info', 'Order Cancelled', `Order #${token} has been cancelled.`);
      await fetchQueue();
    } catch (err: any) {
      onShowToast('error', 'Action failed', err.message);
    }
  };

  const filteredOrders = queueOrders.filter((o) => {
    if (filterTier === 'all') return true;
    const isFac = o.isFacultyPriority || o.serviceTier === 'Faculty Priority' || o.userRole === 'Faculty';
    if (filterTier === 'Faculty Priority') return isFac;
    if (filterTier === 'Standard') return !isFac;
    return true;
  });

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                canManageKitchen
                  ? 'bg-rose-100 text-rose-900 border border-rose-300'
                  : 'bg-stone-100 text-stone-700 border border-stone-300'
              }`}
            >
              {canManageKitchen ? 'Kitchen Operational Station' : 'Live Cafeteria Display'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight mt-1">
            {canManageKitchen ? 'Kitchen Queue Management' : 'Live Order Preparation Queue'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500">
            Priority Queue Order: Faculty Priority Lane (~6 min) &rarr; Standard Queue (~15 min)
          </p>
        </div>

        <button
          onClick={fetchQueue}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-stone-700 text-xs font-semibold hover:bg-stone-50 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Queue Stat Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-sky-200 shadow-xs text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-sky-700">
            <GraduationCap className="w-4 h-4" />
            <span>Faculty Priority</span>
          </div>
          <div className="text-3xl font-black text-sky-900 mt-1">
            {stats.facultyPriority ?? 0}
          </div>
          <div className="text-[11px] text-sky-600 mt-0.5">~6 min target prep</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-stone-600">
            <Clock className="w-4 h-4" />
            <span>Standard Queue</span>
          </div>
          <div className="text-3xl font-black text-stone-900 mt-1">{stats.standard}</div>
          <div className="text-[11px] text-stone-500 mt-0.5">~15 min target prep</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-xs text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-700">
            <ChefHat className="w-4 h-4" />
            <span>Total Active Tickets</span>
          </div>
          <div className="text-3xl font-black text-amber-900 mt-1">{stats.total}</div>
          <div className="text-[11px] text-amber-600 mt-0.5">Kitchen in progress</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-stone-200 shadow-xs text-xs">
        <span className="text-stone-400 font-semibold px-2">Filter Tier:</span>
        {[
          { id: 'all', label: 'All Tickets' },
          { id: 'Faculty Priority', label: 'Faculty Priority' },
          { id: 'Standard', label: 'Standard Queue' },
        ].map((tier) => (
          <button
            key={tier.id}
            onClick={() => setFilterTier(tier.id)}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filterTier.toLowerCase() === tier.id.toLowerCase()
                ? 'bg-zinc-900 text-white font-semibold'
                : 'text-zinc-600 hover:bg-zinc-100'
            }`}
          >
            {tier.label}
          </button>
        ))}
      </div>

      {/* Queue Tickets List */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 bg-stone-200/70 rounded-2xl" />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-14 bg-stone-50 rounded-3xl border border-dashed border-stone-300">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-bold text-stone-800">Kitchen Queue is Clear</p>
            <p className="text-xs text-stone-500 mt-0.5">All active tickets have been fulfilled.</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const isFacultyPriority =
              order.isFacultyPriority ||
              order.serviceTier === 'Faculty Priority' ||
              order.userRole === 'Faculty';

            return (
              <div
                key={order.token}
                className={`p-5 rounded-2xl bg-white border shadow-xs transition-all ${
                  isFacultyPriority
                    ? 'border-sky-300 ring-2 ring-sky-100 bg-linear-to-r from-sky-50/40 via-white to-white'
                    : 'border-stone-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-base text-stone-900">
                        #{order.token}
                      </span>
                      <StatusBadge status={order.status} size="sm" />
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                          isFacultyPriority
                            ? 'bg-sky-100 text-sky-900 border border-sky-300'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {isFacultyPriority && <GraduationCap className="w-3 h-3 text-sky-700" />}
                        <span>{isFacultyPriority ? 'Faculty Priority' : 'Standard'}</span>
                      </span>
                    </div>

                    <div className="text-xs text-stone-500">
                      <span>Type: {order.orderType}</span>
                      {order.deliveryAddress && (
                        <span> &bull; Dest: {order.deliveryAddress}</span>
                      )}
                      <span> &bull; Placed: {order.placedTime}</span>
                      {order.estimatedReadyTime && (
                        <span> &bull; Ready target: {order.estimatedReadyTime}</span>
                      )}
                      {order.userName && isFacultyPriority && (
                        <span> &bull; Faculty: {order.userName}</span>
                      )}
                    </div>

                    {order.items && (
                      <div className="text-xs font-medium text-stone-700 pt-1">
                        {order.items.map((it) => `${it.qty}x ${it.name}`).join(', ')}
                      </div>
                    )}
                  </div>

                  {/* Cook & Staff Action Controls */}
                  {canManageKitchen && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                      {order.status === 0 && (
                        <button
                          onClick={() => handleAdvanceStatus(order.token, 1)}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors"
                        >
                          Confirm Ticket
                        </button>
                      )}

                      {order.status === 1 && (
                        <button
                          onClick={() => handleAdvanceStatus(order.token, 2)}
                          className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-colors"
                        >
                          Start Cooking
                        </button>
                      )}

                      {order.status === 2 && (
                        <button
                          onClick={() => handleAdvanceStatus(order.token, 3)}
                          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors"
                        >
                          Mark Ready
                        </button>
                      )}

                      {order.status === 3 && order.orderType === 'Delivery' && (
                        <button
                          onClick={() => handleAdvanceStatus(order.token, 5)}
                          className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-colors"
                        >
                          Dispatch Delivery
                        </button>
                      )}

                      {order.status === 3 && order.orderType !== 'Delivery' && (
                        <button
                          onClick={() => handleAdvanceStatus(order.token, 4)}
                          className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold transition-colors"
                        >
                          Mark Picked Up
                        </button>
                      )}

                      {order.status === 5 && (
                        <button
                          onClick={() => handleAdvanceStatus(order.token, 6)}
                          className="px-3.5 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-bold transition-colors"
                        >
                          Mark Delivered
                        </button>
                      )}

                      <button
                        onClick={() => handleCancelKitchen(order.token)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                        title="Cancel Order"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
