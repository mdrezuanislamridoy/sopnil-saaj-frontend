import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '../api/client';
import { AxiosError } from 'axios';
import { toast } from 'sonner';

export interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
  avatar?: string;
  phone?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (credentials: any) => Promise<boolean>;
  register: (data: any) => Promise<boolean>;
  logout: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  setToken: (token: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (credentials) => {
        set({ isLoading: true });
        try {
          // The backend LoginDto structure (email, password)
          const response = await apiClient.post('/auth/login', credentials);
          // Backend response structure might vary, adjust according to actual backend response
          const token = response.data?.data?.accessToken || response.data?.accessToken;
          const user = response.data?.data?.user || response.data?.user;
          
          if (token) {
            set({ token, isAuthenticated: true, user, isLoading: false });
            toast.success('Logged in successfully!');
            return true;
          }
          throw new Error('Invalid response');
        } catch (error) {
          const err = error as AxiosError<{ message: string }>;
          toast.error(err.response?.data?.message || 'Login failed');
          set({ isLoading: false, isAuthenticated: false });
          return false;
        }
      },

      register: async (data) => {
        set({ isLoading: true });
        try {
          const response = await apiClient.post('/auth/register', data);
          toast.success('Registration successful! Please login.');
          set({ isLoading: false });
          return true;
        } catch (error) {
          const err = error as AxiosError<{ message: string | string[] }>;
          const msg = Array.isArray(err.response?.data?.message) 
            ? err.response?.data?.message[0] 
            : err.response?.data?.message;
          toast.error(msg || 'Registration failed');
          set({ isLoading: false });
          return false;
        }
      },

      logout: async () => {
        try {
          await apiClient.post('/auth/logout');
        } catch (e) {
          // Ignore error, maybe token already expired
        } finally {
          set({ user: null, token: null, isAuthenticated: false });
          // Clear Cart and Wishlist locally
          localStorage.removeItem('cart-store');
          localStorage.removeItem('wishlist-store');
          toast.success('Logged out successfully');
        }
      },

      fetchProfile: async () => {
        const { token } = get();
        if (!token) return;
        
        set({ isLoading: true });
        try {
          const response = await apiClient.get('/auth/profile');
          const user = response.data?.data || response.data;
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error) {
          console.error('Failed to fetch profile', error);
          set({ user: null, token: null, isAuthenticated: false, isLoading: false });
        }
      },

      setToken: (token: string) => {
        set({ token, isAuthenticated: true });
      }
    }),
    {
      name: 'auth-store', // Persist auth info in local storage
      partialize: (state) => ({ 
        token: state.token, 
        isAuthenticated: state.isAuthenticated 
      }), // only persist token & auth status, fetch profile on load
    }
  )
);
