import React, { useState, useEffect } from 'react';
import { Order } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/StatusBadge';
import {
  Search,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  RotateCcw,
  ShoppingBag,
  CreditCard,
  Banknote,
  AlertCircle,
  Check,
  GraduationCap,
} from 'lucide-react';

interface OrdersViewProps {
  onShowToast: (type: 'success' | 'warning' | 'error' | 'info', title: string, desc?: string) => void;
  onOpenAuth: () => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({ onShowToast, onOpenAuth }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [trackToken, setTrackToken] = useState<string>('');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  const fetchMyOrders = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await api.orders.getMyOrders();
      setOrders(res.orders);
    } catch (err: any) {
      onShowToast('error', 'Failed to load orders', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyOrders();
  }, [user]);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = trackToken.trim().toUpperCase();
    if (!query) return;

    setTrackError(null);
    const found = orders.find((o) => o.token.toUpperCase() === query);
    if (found) {
      setSearchedOrder(found);
    } else {
      // Look up via API if staff or user
      api.orders
        .getAllOrders()
        .then((res) => {
          const match = res.orders.find((o) => o.token.toUpperCase() === query);
          if (match) {
            setSearchedOrder(match);
          } else {
            setTrackError(`No active order found with token #${query}`);
            setSearchedOrder(null);
          }
        })
        .catch(() => {
          setTrackError(`No order found with token #${query}`);
          setSearchedOrder(null);
        });
    }
  };

  const handleCancelOrder = async (token: string) => {
    if (!confirm(`Are you sure you want to cancel Order #${token}?`)) return;

    try {
      await api.orders.cancelOrder(token, 'Cancelled by customer');
      onShowToast('success', 'Order Cancelled', `Order #${token} has been cancelled and stock restored.`);
      await fetchMyOrders();
      if (searchedOrder?.token === token) {
        setSearchedOrder((prev) => (prev ? { ...prev, status: 'cancelled', cancelled: true } : null));
      }
    } catch (err: any) {
      onShowToast('error', 'Cancellation failed', err.message);
    }
  };

  const renderOrderCard = (order: Order) => {
    const isCancelled = order.cancelled || order.status === 'cancelled';
    const currentStep = typeof order.status === 'number' ? order.status : -1;

    const steps = [
      { num: 0, label: 'Placed', time: order.placedTime },
      { num: 1, label: 'Confirmed', time: order.confirmedTime },
      { num: 2, label: 'Preparing', time: order.preparingTime },
      { num: 3, label: 'Ready', time: order.readyTime },
      {
        num: order.orderType === 'Delivery' ? 5 : 4,
        label: order.orderType === 'Delivery' ? 'Out for Delivery' : 'Picked Up',
        time: order.orderType === 'Delivery' ? order.outForDeliveryTime : order.pickedUpTime,
      },
      ...(order.orderType === 'Delivery'
        ? [{ num: 6, label: 'Delivered', time: order.deliveredTime }]
        : []),
    ];

    return (
      <div
        key={order.token}
        className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-6 space-y-4"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-base text-stone-900 tracking-tight">
              Order #{order.token}
            </span>
            <StatusBadge status={order.status} />
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
            <span>{order.orderType}</span>
            <span>&bull;</span>
            {order.isFacultyPriority || order.serviceTier === 'Faculty Priority' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-800 bg-sky-100 px-2.5 py-0.5 rounded-full">
                <GraduationCap className="w-3 h-3 text-sky-700" />
                <span>Faculty Priority Lane</span>
              </span>
            ) : (
              <span>Standard Queue</span>
            )}
          </div>
        </div>

        {/* Step Progression Timeline */}
        {!isCancelled && (
          <div className="py-2">
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
              {steps.map((st) => {
                const isCompleted = currentStep >= st.num;
                const isCurrent = currentStep === st.num;

                return (
                  <div key={st.num} className="flex flex-col items-center text-center">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                        isCurrent
                          ? 'bg-zinc-900 text-white ring-4 ring-zinc-900/10'
                          : isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-stone-100 text-stone-400 border border-stone-200'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5" /> : st.num}
                    </div>
                    <span
                      className={`text-[11px] mt-1 font-semibold leading-tight ${
                        isCurrent
                          ? 'text-zinc-900 font-bold'
                          : isCompleted
                          ? 'text-stone-800'
                          : 'text-stone-400'
                      }`}
                    >
                      {st.label}
                    </span>
                    {st.time && (
                      <span className="text-[10px] text-stone-400 mt-0.5">{st.time}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Items Summary */}
        <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-100 space-y-1.5 text-xs">
          <div className="font-semibold text-stone-700">Ordered Dishes:</div>
          <div className="divide-y divide-stone-200/60">
            {order.items.map((it, idx) => (
              <div key={idx} className="py-1 flex justify-between text-stone-600">
                <span>
                  {it.qty}x {it.name}
                </span>
                <span className="font-semibold text-stone-900">Rs. {it.price * it.qty}</span>
              </div>
            ))}
          </div>

          {order.deliveryAddress && (
            <div className="pt-2 text-[11px] text-stone-500">
              <strong>Delivery Destination:</strong> {order.deliveryAddress}
            </div>
          )}
        </div>

        {/* Footer info & Cancellation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="text-xs text-stone-500">
            <span>Payment: </span>
            <strong className="text-stone-800">{order.paymentMethod}</strong>
            {order.paymentMethod === 'Online' && (
              <span className="text-stone-500">
                {' '}
                ({order.onlineProvider || 'Direct'} &bull; Rs. {order.amountSent || order.total})
              </span>
            )}
            <span className="mx-2">&bull;</span>
            <span>Total: </span>
            <strong className="text-stone-900 text-sm font-extrabold">Rs. {order.total}</strong>
          </div>

          {/* User Cancellation Check */}
          {!isCancelled && typeof order.status === 'number' && order.status <= 2 && (
            <button
              onClick={() => handleCancelOrder(order.token)}
              className="text-xs font-semibold text-rose-600 hover:text-rose-800 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 transition-colors"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>
    );
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 bg-white rounded-3xl border border-stone-200 shadow-xs text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center">
          <ClipboardList className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-stone-900">Sign in to View Your Orders</h2>
        <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
          Log in with your university enrollment ID to view your past and active food orders.
        </p>
        <button
          onClick={onOpenAuth}
          className="mt-2 px-6 py-2.5 rounded-xl bg-[#720E2A] text-white font-bold text-xs hover:bg-[#8E1638]"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
          My Campus Orders
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
          Track preparation status, live queue advancement, and collection tokens.
        </p>
      </div>

      {/* Track by Token Bar */}
      <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Fast Order Tracking
        </h3>
        <form onSubmit={handleTrackSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={trackToken}
              onChange={(e) => setTrackToken(e.target.value)}
              placeholder="Enter Token ID (e.g. CB-101)..."
              className="w-full pl-10 pr-4 py-2 bg-zinc-50 rounded-xl border border-zinc-200 text-xs sm:text-sm text-zinc-900 focus:outline-hidden focus:border-zinc-900"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors"
          >
            Track
          </button>
        </form>

        {trackError && (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{trackError}</span>
          </div>
        )}

        {searchedOrder && (
          <div className="pt-2">
            <div className="text-xs font-bold text-stone-700 mb-2">Tracked Result:</div>
            {renderOrderCard(searchedOrder)}
          </div>
        )}
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-stone-900">All Placed Orders</h2>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2].map((n) => (
              <div key={n} className="h-44 bg-stone-200/70 rounded-2xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-14 bg-stone-50 rounded-3xl border border-dashed border-stone-300">
            <ClipboardList className="w-10 h-10 text-stone-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-stone-700">No orders placed yet</p>
            <p className="text-xs text-stone-500 mt-0.5">
              Browse the menu to place your first cafeteria order.
            </p>
          </div>
        ) : (
          orders.map((order) => renderOrderCard(order))
        )}
      </div>
    </div>
  );
};
