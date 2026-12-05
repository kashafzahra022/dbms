import { MenuItem, Order, QueueItem, QueueStat, UserRole } from '../types';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
const API_BASE = configuredApiUrl
  ? (/\/api$/i.test(configuredApiUrl) ? configuredApiUrl : `${configuredApiUrl}/api`)
  : '/api';

function getAuthToken(): string | null {
  return localStorage.getItem('cb_auth_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json()
    : { error: `API endpoint not found (${res.status}). Check the deployed backend URL.` };
  if (!res.ok || data.success === false) {
    throw new Error(data.error || 'Network request failed');
  }

  return data;
}

export const api = {
  // Auth
  auth: {
    async login(payload: { enrollment: string; password: string; role?: UserRole }) {
      return request<{
        success: boolean;
        message: string;
        token: string;
        user: any;
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },

    async register(payload: {
      name: string;
      enrollment: string;
      password: string;
      role: UserRole;
      email?: string;
    }) {
      return request<{
        success: boolean;
        message: string;
        token: string;
        user: any;
      }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },

    async getCurrentUser() {
      return request<{
        success: boolean;
        user: any;
      }>('/auth/me');
    },

    async listUsers() {
      return request<{ success: boolean; users: any[] }>('/auth/users');
    },
  },

  // Menu
  menu: {
    async getMenu(category?: string, search?: string) {
      const params = new URLSearchParams();
      if (category && category !== 'All') params.set('category', category);
      if (search) params.set('search', search);
      const query = params.toString() ? `?${params.toString()}` : '';
      return request<{ success: boolean; total: number; menu: MenuItem[] }>(`/menu${query}`);
    },

    async createItem(item: Omit<MenuItem, 'id' | 'isAvailable'>) {
      return request<{ success: boolean; message: string; item: MenuItem }>('/menu', {
        method: 'POST',
        body: JSON.stringify(item),
      });
    },

    async updateItem(id: number, updates: Partial<MenuItem>) {
      return request<{ success: boolean; message: string; item: MenuItem }>(`/menu/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    },

    async deleteItem(id: number) {
      return request<{ success: boolean; message: string }>(`/menu/${id}`, {
        method: 'DELETE',
      });
    },

    async adjustStock(id: number, delta?: number, newStock?: number) {
      return request<{ success: boolean; stock: number; item: MenuItem }>(`/menu/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ delta, newStock }),
      });
    },
  },

  // Orders
  orders: {
    async create(orderData: any) {
      return request<{ success: boolean; message: string; order: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify(orderData),
      });
    },

    async getMyOrders() {
      return request<{ success: boolean; count: number; orders: Order[] }>('/orders/my');
    },

    async getAllOrders(status?: number | string, type?: string) {
      const params = new URLSearchParams();
      if (status !== undefined) params.set('status', String(status));
      if (type) params.set('type', type);
      const query = params.toString() ? `?${params.toString()}` : '';
      return request<{ success: boolean; count: number; orders: Order[] }>(`/orders/all${query}`);
    },

    async getQueue() {
      return request<{
        success: boolean;
        stats: QueueStat;
        queue: QueueItem[];
      }>('/orders/queue');
    },

    async updateStatus(token: string, status: number) {
      return request<{ success: boolean; message: string; order: Order }>(`/orders/${token}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },

    async cancelOrder(token: string, reason?: string) {
      return request<{ success: boolean; message: string; order: Order }>(`/orders/${token}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
    },
  },
};
