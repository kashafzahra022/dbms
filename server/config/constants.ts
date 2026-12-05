export type UserRole = 'Student' | 'Faculty' | 'Cook' | 'Admin';

export interface CampusAccount {
  name: string;
  number: string;
  instructions: string;
}

export const USER_ROLES: { [key in UserRole]: { label: string; description: string } } = {
  Student: {
    label: 'Student / Customer',
    description: 'Browse menu, order food for pickup or dining, and track live kitchen order progress.',
  },
  Faculty: {
    label: 'Faculty Member',
    description: 'Automatic Faculty Priority queue with expedited ~6-minute kitchen prep and campus desk delivery privileges.',
  },
  Cook: {
    label: 'Cook / Kitchen Staff',
    description: 'Manage kitchen menu items, live stock levels, and transition orders through preparation stages.',
  },
  Admin: {
    label: 'Cafeteria Manager / Admin',
    description: 'Full administrative rights across menu, live stock, kitchen queue, orders, and system settings.',
  },
};

export const ORDER_STATUS_MAP: Record<number | string, { label: string; color: string; bg: string }> = {
  0: { label: 'Order Placed', color: '#D97706', bg: 'bg-amber-50 text-amber-800 border-amber-300' },
  1: { label: 'Order Confirmed', color: '#059669', bg: 'bg-emerald-50 text-emerald-800 border-emerald-300' },
  2: { label: 'Preparing in Kitchen', color: '#7C3AED', bg: 'bg-purple-50 text-purple-800 border-purple-300' },
  3: { label: 'Ready for Pickup', color: '#2563EB', bg: 'bg-blue-50 text-blue-800 border-blue-300' },
  4: { label: 'Picked Up', color: '#0891B2', bg: 'bg-cyan-50 text-cyan-800 border-cyan-300' },
  5: { label: 'Out for Delivery', color: '#EA580C', bg: 'bg-orange-50 text-orange-800 border-orange-300' },
  6: { label: 'Delivered', color: '#16A34A', bg: 'bg-green-50 text-green-800 border-green-300' },
  cancelled: { label: 'Cancelled', color: '#DC2626', bg: 'bg-red-50 text-red-800 border-red-300' },
};

export const DELIVERY_CHARGE = 100;

export const SERVICE_TIERS = {
  Standard: {
    key: 'Standard',
    timeMinutes: 15,
    charge: 0,
    label: 'Standard Queue (~15 min)',
    description: 'Standard kitchen preparation queue for students and campus visitors.',
    facultyOnly: false,
  },
  FacultyPriority: {
    key: 'Faculty Priority',
    timeMinutes: 6,
    charge: 0,
    label: 'Faculty Priority Lane (~6 min)',
    description: 'Expedited fast-track kitchen preparation exclusively for university faculty.',
    facultyOnly: true,
  },
};

export const CAMPUS_PAYMENT_ACCOUNTS: Record<string, CampusAccount> = {
  Easypaisa: {
    name: 'Bahria Table Cafeteria Official',
    number: '0300-1234567',
    instructions: 'Send exact bill amount via Easypaisa to the cafeteria merchant number.',
  },
  Bank: {
    name: 'Bahria Table Cafeteria — Meezan Bank',
    number: 'PK36 MEZN 0001 2300 1234 5678',
    instructions: 'Transfer to university cafeteria IBAN with your enrollment ID as transfer remark.',
  },
};
