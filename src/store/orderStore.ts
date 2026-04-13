import { create } from 'zustand';
import { apiClient, getErrorMessage } from '../api/client';
import { useAuthStore } from './authStore';
import { toast } from 'sonner';
import { CartItem } from './cartStore';

export interface OrderAddress {
  id?: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  district: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  createdAt: string;
  shippingName?: string;
  shippingPhone?: string;
  shippingAddress?: string;
  shippingCity?: string;
  shippingZip?: string;
  paymentMethod: 'CASH_ON_DELIVERY' | 'SSL_COMMERZ' | string;
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  isLoading: boolean;
  error: string | null;
  fetchMyOrders: () => Promise<void>;
  fetchAllOrders: () => Promise<void>;
  fetchOrderById: (id: string) => Promise<void>;
  createOrder: (orderData: any) => Promise<boolean>;
  updateOrderStatus: (id: string, status: string) => Promise<boolean>;
  cancelOrder: (orderId: string) => Promise<boolean>;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,

  fetchMyOrders: async () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    if (!isAuth) return;

    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get('/orders/my');
      set({ orders: response.data?.data || response.data || [], isLoading: false });
    } catch (error) {
      const msg = getErrorMessage(error, 'Failed to load orders');
      console.error('Failed to fetch orders:', msg);
      set({ isLoading: false, error: msg });
    }
  },

  fetchAllOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get('/orders/admin/all');
      set({ orders: response.data?.data || response.data || [], isLoading: false });
    } catch (error) {
      const msg = getErrorMessage(error, 'Failed to load orders');
      console.error('Failed to fetch all orders:', msg);
      set({ isLoading: false, error: msg });
    }
  },

  updateOrderStatus: async (id, status) => {
    try {
      await apiClient.patch(`/orders/admin/${id}/status`, { status });
      set({
        orders: get().orders.map(o => o.id === id ? { ...o, status: status as any } : o),
      });
      toast.success('Order status updated');
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update status'));
      return false;
    }
  },

  fetchOrderById: async (id: string) => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    if (!isAuth) return;

    set({ isLoading: true, currentOrder: null, error: null });
    try {
      const response = await apiClient.get(`/orders/my/${id}`);
      set({ currentOrder: response.data?.data || response.data, isLoading: false });
    } catch (error) {
      const msg = getErrorMessage(error, 'Failed to load order');
      console.error('Failed to fetch order:', msg);
      set({ isLoading: false, error: msg });
    }
  },

  createOrder: async (orderData) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post('/orders', orderData);
      await get().fetchMyOrders();
      set({ isLoading: false });
      toast.success('Order placed successfully!');
      return true;
    } catch (error) {
      const msg = getErrorMessage(error, 'Failed to place order. Please try again.');
      console.error('Failed to create order:', msg);
      toast.error(msg);
      set({ isLoading: false, error: msg });
      return false;
    }
  },

  cancelOrder: async (orderId: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.patch(`/orders/my/${orderId}/cancel`);
      await get().fetchMyOrders();
      set({ isLoading: false });
      toast.success('Order cancelled successfully!');
      return true;
    } catch (error) {
      const msg = getErrorMessage(error, 'Failed to cancel order.');
      console.error('Failed to cancel order:', msg);
      toast.error(msg);
      set({ isLoading: false, error: msg });
      return false;
    }
  },
}));
