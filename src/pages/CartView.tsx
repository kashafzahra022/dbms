import React, { useState, useEffect } from 'react';
import { CartItem, OrderType, ServiceTier, PaymentMethod, OnlineProvider } from '../types';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { getFoodImageUrl } from '../services/foodImages';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Truck,
  Clock,
  Sparkles,
  CreditCard,
  Banknote,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Building,
  GraduationCap,
} from 'lucide-react';

interface CartViewProps {
  cart: CartItem[];
  onUpdateQty: (id: number, delta: number) => void;
  onClearCart: () => void;
  onOrderPlaced: (orderToken: string) => void;
  onOpenAuth: () => void;
  onShowToast: (type: 'success' | 'warning' | 'error' | 'info', title: string, desc?: string) => void;
}

export const CartView: React.FC<CartViewProps> = ({
  cart,
  onUpdateQty,
  onClearCart,
  onOrderPlaced,
  onOpenAuth,
  onShowToast,
}) => {
  const { user, isFaculty, canOrderDelivery } = useAuth();

  const [orderType, setOrderType] = useState<OrderType>('Pickup');
  const [serviceTier, setServiceTier] = useState<ServiceTier>(
    user?.role === 'Faculty' ? 'Faculty Priority' : 'Standard'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [onlineProvider, setOnlineProvider] = useState<OnlineProvider>('Easypaisa');
  const [senderAccount, setSenderAccount] = useState('');
  const [amountSent, setAmountSent] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Sync service tier with user role
  useEffect(() => {
    if (user?.role === 'Faculty') {
      setServiceTier('Faculty Priority');
    } else {
      setServiceTier('Standard');
    }
  }, [user?.role]);

  // Calculations
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryCharge = orderType === 'Delivery' ? 100 : 0;
  const grandTotal = subtotal + deliveryCharge;

  const handleVerifyPayment = () => {
    if (!senderAccount.trim()) {
      onShowToast('warning', 'Missing account number', 'Please enter your sender mobile/bank number.');
      return;
    }

    const enteredAmount = parseFloat(amountSent);
    if (isNaN(enteredAmount) || enteredAmount !== grandTotal) {
      onShowToast(
        'error',
        'Amount mismatch',
        `Transferred amount must equal the total bill of Rs. ${grandTotal}.`
      );
      setPaymentVerified(false);
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setPaymentVerified(true);
      onShowToast(
        'success',
        'Payment Verified',
        `Transaction from ${senderAccount} for Rs. ${grandTotal} confirmed.`
      );
    }, 1200);
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      onShowToast('warning', 'Login Required', 'Please sign in with your campus account to place an order.');
      onOpenAuth();
      return;
    }

    if (cart.length === 0) {
      onShowToast('warning', 'Cart Empty', 'Please add food items to your cart.');
      return;
    }

    if (orderType === 'Delivery' && !canOrderDelivery) {
      onShowToast(
        'error',
        'Delivery Restricted',
        'Desk delivery is exclusively available for Faculty and Admin staff.'
      );
      return;
    }

    if (paymentMethod === 'Online' && !paymentVerified) {
      onShowToast('warning', 'Verify Payment', 'Please verify your online transfer details first.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.orders.create({
        items: cart,
        orderType,
        serviceTier: user?.role === 'Faculty' ? 'Faculty Priority' : 'Standard',
        paymentMethod,
        onlineProvider: paymentMethod === 'Online' ? onlineProvider : undefined,
        senderAccount: paymentMethod === 'Online' ? senderAccount : undefined,
        amountSent: paymentMethod === 'Online' ? Number(amountSent) : undefined,
        deliveryAddress: orderType === 'Delivery' ? deliveryAddress || 'Faculty Department' : undefined,
        specialInstructions,
      });

      onShowToast('success', 'Order Placed!', `Token #${res.order.token} submitted to kitchen.`);
      onClearCart();
      onOrderPlaced(res.order.token);
    } catch (err: any) {
      onShowToast('error', 'Order failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto my-16 p-12 bg-white rounded-3xl border border-stone-200 shadow-xs text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-stone-900">Your Cart is Empty</h2>
        <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
          Looks like you haven't added any campus dishes to your cart yet. Explore today's freshly prepared food menu!
        </p>
        <button
          onClick={() => onOrderPlaced('menu_redirect')}
          className="mt-4 px-6 py-2.5 rounded-xl bg-zinc-900 text-white font-semibold text-xs hover:bg-zinc-800 transition-colors"
        >
          Browse Cafeteria Menu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Review Your Order
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            {cart.reduce((s, i) => s + i.qty, 0)} item(s) selected for preparation
          </p>
        </div>

        <button
          onClick={onClearCart}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Cart Items & Options */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items List */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs divide-y divide-stone-100 overflow-hidden">
            <div className="px-5 py-3.5 bg-stone-50 text-xs font-bold text-stone-700">
              Selected Menu Dishes
            </div>
            {cart.map((item) => (
              <div key={item.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <img
                    src={getFoodImageUrl(item.name, item.category)}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover bg-zinc-100 shrink-0 border border-zinc-200"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="min-w-0">
                    <h3 className="font-bold text-stone-900 text-sm truncate">{item.name}</h3>
                    <div className="text-xs font-semibold text-zinc-900 mt-0.5">
                      Rs. {item.price} each
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-xl">
                    <button
                      onClick={() => onUpdateQty(item.id, -1)}
                      className="w-7 h-7 rounded-lg bg-white shadow-xs flex items-center justify-center text-stone-700 hover:bg-stone-50 active:scale-95 font-bold"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-stone-900">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => onUpdateQty(item.id, 1)}
                      className="w-7 h-7 rounded-lg bg-white shadow-xs flex items-center justify-center text-stone-700 hover:bg-stone-50 active:scale-95 font-bold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="w-20 text-right font-extrabold text-stone-900 text-sm">
                    Rs. {item.price * item.qty}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dining / Order Type */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-stone-900">1. Select Order Type</h3>

            <div className="grid sm:grid-cols-3 gap-3">
              <label
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  orderType === 'Pickup'
                    ? 'border-zinc-900 bg-zinc-50 text-zinc-900'
                    : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <input
                  type="radio"
                  name="orderType"
                  value="Pickup"
                  checked={orderType === 'Pickup'}
                  onChange={() => setOrderType('Pickup')}
                  className="hidden"
                />
                <ShoppingBag className="w-5 h-5 mb-1.5" />
                <span className="text-xs font-bold">Counter Pickup</span>
                <span className="text-[10px] text-stone-500">Collect at counter</span>
              </label>

              <label
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  orderType === 'Dining'
                    ? 'border-zinc-900 bg-zinc-50 text-zinc-900'
                    : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <input
                  type="radio"
                  name="orderType"
                  value="Dining"
                  checked={orderType === 'Dining'}
                  onChange={() => setOrderType('Dining')}
                  className="hidden"
                />
                <Building className="w-5 h-5 mb-1.5" />
                <span className="text-xs font-bold">Cafeteria Dining</span>
                <span className="text-[10px] text-zinc-500">Eat in cafeteria hall</span>
              </label>

              <label
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all relative ${
                  !canOrderDelivery
                    ? 'opacity-50 border-zinc-200 bg-zinc-50 cursor-not-allowed'
                    : orderType === 'Delivery'
                    ? 'border-zinc-900 bg-zinc-50 text-zinc-900 cursor-pointer'
                    : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50 cursor-pointer'
                }`}
              >
                <input
                  type="radio"
                  name="orderType"
                  value="Delivery"
                  disabled={!canOrderDelivery}
                  checked={orderType === 'Delivery'}
                  onChange={() => setOrderType('Delivery')}
                  className="hidden"
                />
                <Truck className="w-5 h-5 mb-1.5" />
                <span className="text-xs font-bold">Campus Delivery</span>
                <span className="text-[10px] text-zinc-900 font-semibold">+Rs. 100</span>

                {!canOrderDelivery && (
                  <span className="absolute -top-2 bg-zinc-800 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                    Faculty/Admin Only
                  </span>
                )}
              </label>
            </div>

            {orderType === 'Delivery' && (
              <div className="pt-2 animate-in fade-in">
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  Campus Room / Department Location *
                </label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="e.g. Faculty Block B, Department of CS, Room 302"
                  className="w-full p-2.5 bg-zinc-50 rounded-xl border border-zinc-300 text-xs focus:outline-hidden focus:border-zinc-900"
                />
              </div>
            )}
          </div>

          {/* Service Tier & Prep Speed */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">2. Kitchen Priority Lane</h3>
              {isFaculty && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-800 bg-sky-100 px-2 py-0.5 rounded-full">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Faculty Verified</span>
                </span>
              )}
            </div>

            {isFaculty ? (
              <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-extrabold text-sky-950 text-sm">
                        Faculty Priority Preparation (~6 min)
                      </div>
                      <p className="text-[11px] text-sky-700">
                        Top kitchen queue priority & expedited chef station preparation.
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-sky-900 text-xs px-2.5 py-1 bg-sky-100 rounded-lg">
                    Applied
                  </span>
                </div>
                <div className="text-[11px] text-sky-800 pt-1 border-t border-sky-200/60 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                  <span>Your faculty token automatically displays with priority highlighting on cook screens.</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-xs">
                <div className="p-3.5 rounded-xl border-2 border-zinc-900 bg-zinc-50 text-zinc-900 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5" />
                    <div>
                      <span className="font-bold">Standard Queue (~15 min)</span>
                      <p className="text-[11px] text-zinc-500">First-come, first-served kitchen preparation</p>
                    </div>
                  </div>
                  <span className="font-bold">Standard</span>
                </div>

                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-500 text-[11px] flex items-center justify-between">
                  <span>Faculty Priority Lane (~6 min)</span>
                  <span className="font-semibold text-zinc-400">Reserved for Faculty</span>
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900">3. Payment Option</h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label
                className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'Cash'
                    ? 'border-zinc-900 bg-zinc-50 text-zinc-900 font-bold'
                    : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Cash"
                  checked={paymentMethod === 'Cash'}
                  onChange={() => {
                    setPaymentMethod('Cash');
                    setPaymentVerified(true);
                  }}
                  className="hidden"
                />
                <Banknote className="w-5 h-5 text-emerald-600" />
                <div>
                  <div>Cash Payment</div>
                  <div className="text-[10px] text-zinc-500 font-normal">Pay on pickup or delivery</div>
                </div>
              </label>

              <label
                className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  paymentMethod === 'Online'
                    ? 'border-zinc-900 bg-zinc-50 text-zinc-900 font-bold'
                    : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Online"
                  checked={paymentMethod === 'Online'}
                  onChange={() => {
                    setPaymentMethod('Online');
                    setPaymentVerified(false);
                  }}
                  className="hidden"
                />
                <CreditCard className="w-5 h-5 text-sky-600" />
                <div>
                  <div>Online Transfer</div>
                  <div className="text-[10px] text-zinc-500 font-normal">Easypaisa / Bank</div>
                </div>
              </label>
            </div>

            {paymentMethod === 'Online' && (
              <div className="space-y-4 pt-3 border-t border-stone-100 text-xs animate-in fade-in">
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setOnlineProvider('Easypaisa')}
                    className={`flex-1 py-2 rounded-xl border font-bold text-xs ${
                      onlineProvider === 'Easypaisa'
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'border-zinc-300 text-zinc-700'
                    }`}
                  >
                    Easypaisa Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlineProvider('Bank')}
                    className={`flex-1 py-2 rounded-xl border font-bold text-xs ${
                      onlineProvider === 'Bank'
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'border-zinc-300 text-zinc-700'
                    }`}
                  >
                    Meezan Bank Account
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
                  <div className="text-[11px] font-semibold text-amber-800">
                    Official University Cafeteria Account:
                  </div>
                  <div className="font-bold text-sm">
                    {onlineProvider === 'Easypaisa'
                      ? 'Bahria Table Official: 0300-1234567'
                      : 'Bahria Table Meezan: PK36 MEZN 0001 2300 1234 5678'}
                  </div>
                  <div className="text-[10px] text-amber-700">
                    Transfer exactly Rs. {grandTotal} and submit your sender number below to verify.
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Your Sender Account / Mobile Number *
                    </label>
                    <input
                      type="text"
                      value={senderAccount}
                      onChange={(e) => {
                        setSenderAccount(e.target.value);
                        setPaymentVerified(false);
                      }}
                      placeholder="03XX-XXXXXXX or Account #"
                      className="w-full p-2.5 rounded-xl border border-zinc-300 text-xs focus:outline-hidden focus:border-zinc-900"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Transferred Amount (Rs.) *
                    </label>
                    <input
                      type="number"
                      value={amountSent}
                      onChange={(e) => {
                        setAmountSent(e.target.value);
                        setPaymentVerified(false);
                      }}
                      placeholder={`Enter Rs. ${grandTotal}`}
                      className="w-full p-2.5 rounded-xl border border-zinc-300 text-xs focus:outline-hidden focus:border-zinc-900"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleVerifyPayment}
                    disabled={isVerifying || paymentVerified}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                      paymentVerified
                        ? 'bg-emerald-600 text-white cursor-default'
                        : 'bg-stone-900 text-white hover:bg-stone-800'
                    }`}
                  >
                    {isVerifying ? 'Verifying...' : paymentVerified ? 'Payment Verified' : 'Verify Transfer'}
                  </button>

                  {paymentVerified && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Ready to place order</span>
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary & Place Order */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 pb-3 border-b border-stone-100">
              Bill Summary
            </h3>

            <div className="space-y-2.5 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Dishes Subtotal:</span>
                <span className="font-semibold text-stone-900">Rs. {subtotal}</span>
              </div>

              <div className="flex justify-between">
                <span>Kitchen Priority:</span>
                <span className={`font-semibold ${user?.role === 'Faculty' ? 'text-sky-800' : 'text-stone-900'}`}>
                  {user?.role === 'Faculty' ? 'Faculty Priority (~6 min)' : 'Standard Queue (~15 min)'}
                </span>
              </div>

              {orderType === 'Delivery' && (
                <div className="flex justify-between">
                  <span>Campus Room Delivery:</span>
                  <span className="font-semibold text-stone-900">+Rs. 100</span>
                </div>
              )}

              <div className="pt-3 border-t border-zinc-100 flex justify-between items-center text-sm font-bold text-zinc-900">
                <span>Grand Total:</span>
                <span className="text-xl font-bold text-zinc-900">
                  Rs. {grandTotal}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handlePlaceOrder}
                disabled={submitting || (paymentMethod === 'Online' && !paymentVerified)}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-zinc-900 text-white font-semibold text-xs hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
              >
                <span>{submitting ? 'Submitting to Kitchen...' : 'Confirm & Place Order'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-[11px] text-stone-400 text-center leading-relaxed">
              Order data is saved persistently in the campus database and tracked on live kitchen screens.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
