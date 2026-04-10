import { create } from 'zustand';
import { apiClient } from '../api/client';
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
  
  fetchMyOrders: () => Promise<void>;
  fetchAllOrders: () => Promise<void>;
  fetchOrderById: (id: string) => Promise<void>;
  createOrder: (orderData: any) => Promise<boolean>;
  updateOrderStatus: (id: string, status: string) => Promise<boolean>;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,

  fetchMyOrders: async () => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    if (!isAuth) return;
    
    set({ isLoading: true });
    try {
      const response = await apiClient.get('/orders/my');
      set({ orders: response.data?.data || response.data || [], isLoading: false });
    } catch (error) {
      console.error('Failed to fetch orders', error);
      set({ isLoading: false });
    }
  },

  fetchAllOrders: async () => {
    set({ isLoading: true });
    try {
      const response = await apiClient.get('/orders');
      set({ orders: response.data?.data || response.data || [], isLoading: false });
    } catch (error) {
      console.error('Failed to fetch all orders', error);
      set({ isLoading: false });
    }
  },

  updateOrderStatus: async (id, status) => {
    try {
      await apiClient.patch(`/orders/${id}/status`, { status });
      set({
        orders: get().orders.map(o => o.id === id ? { ...o, status: status as any } : o)
      });
      toast.success('Order status updated');
      return true;
    } catch (error) {
      toast.error('Failed to update status');
      return false;
    }
  },

  fetchOrderById: async (id: string) => {
    const isAuth = useAuthStore.getState().isAuthenticated;
    if (!isAuth) return;
    
    set({ isLoading: true, currentOrder: null });
    try {
      const response = await apiClient.get(`/orders/my/${id}`);
      set({ currentOrder: response.data?.data || response.data, isLoading: false });
    } catch (error) {
      console.error('Failed to fetch order', error);
      set({ isLoading: false });
    }
  },

  createOrder: async (orderData) => {
    set({ isLoading: true });
    try {
      await apiClient.post('/orders', orderData);
      set({ isLoading: false });
      toast.success('Order placed successfully!');
      return true;
    } catch (error) {
      console.error('Failed to create order', error);
      toast.error('Failed to place order. Please try again.');
      set({ isLoading: false });
      return false;
    }
  }
}));
