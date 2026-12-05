export type UserRole = 'Student' | 'Faculty' | 'Cook' | 'Admin';

export interface User {
  id: string;
  name: string;
  enrollment: string;
  email?: string;
  role: UserRole;
  createdAt: string;
}

export interface MenuItem {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  isAvailable: boolean;
  image?: string;
}

export interface CartItem {
  id: number;
  name: string;
  price: number;
  category?: string;
  qty: number;
}

export type OrderType = 'Pickup' | 'Dining' | 'Delivery';
export type ServiceTier = 'Standard' | 'Faculty Priority' | string;
export type PaymentMethod = 'Cash' | 'Online';
export type OnlineProvider = 'Easypaisa' | 'Bank';

export interface Order {
  token: string;
  userId: string;
  userEnrollment: string;
  userName: string;
  userRole: string;
  items: { id: number; name: string; price: number; qty: number }[];
  orderType: OrderType;
  serviceTier: ServiceTier;
  isFacultyPriority?: boolean;
  status: number | 'cancelled';
  deliveryAddress?: string;
  specialInstructions?: string;
  placedTime: string;
  confirmedTime?: string | null;
  preparingTime?: string | null;
  readyTime?: string | null;
  pickedUpTime?: string | null;
  outForDeliveryTime?: string | null;
  deliveredTime?: string | null;
  estimatedReadyTime: string;
  subtotal: number;
  serviceCharge: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: PaymentMethod;
  onlineProvider?: OnlineProvider | null;
  senderAccount?: string | null;
  amountSent?: number | null;
  paymentVerified: boolean;
  deliveryConfirmed: boolean;
  pickupConfirmed: boolean;
  cancelled: boolean;
  cancelledReason?: string;
  createdAt: string;
}

export interface QueueStat {
  standard: number;
  facultyPriority: number;
  total: number;
}

export interface QueueItem {
  token: string;
  userName?: string;
  userRole?: string;
  orderType: OrderType;
  serviceTier: string;
  isFacultyPriority: boolean;
  status: number;
  deliveryAddress?: string;
  placedTime: string;
  estimatedReadyTime: string;
  itemCount: number;
}
