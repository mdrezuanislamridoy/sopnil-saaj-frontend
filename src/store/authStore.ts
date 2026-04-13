import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient, getErrorMessage } from '../api/client';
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
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  verificationToken: string | null;
  profileFetched: boolean;
}

interface AuthActions {
  login: (credentials: any) => Promise<boolean>;
  register: (data: any) => Promise<{ success: boolean; token?: string }>;
  verifyEmail: (code: string, token: string) => Promise<boolean>;
  resendVerification: (email: string) => Promise<{ success: boolean; token?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; token?: string }>;
  resetPassword: (code: string, token: string, newPassword: string) => Promise<boolean>;
  logout: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  setToken: (token: string) => void;
  setTokens: (accessToken: string, refreshToken?: string) => void;
}




export const useAuthStore = create<AuthState & { actions: AuthActions }>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      verificationToken: null,
      profileFetched: false,

      actions: {
        login: async (credentials) => {
          set({ isLoading: true });
          try {
            const response = await apiClient.post('/auth/login', credentials);
            const token = response.data?.data?.accessToken || response.data?.accessToken;
            const refreshToken = response.data?.data?.refreshToken || response.data?.refreshToken;
            const user = response.data?.data?.user || response.data?.user;

            if (token) {
              set({ token, refreshToken, isAuthenticated: true, user, isLoading: false, profileFetched: true });
              toast.success('Logged in successfully!');
              return true;
            }
            throw new Error('Invalid response');
          } catch (error) {
            toast.error(getErrorMessage(error, 'Login failed'));
            set({ isLoading: false, isAuthenticated: false });
            return false;
          }
        },

        register: async (data) => {
          set({ isLoading: true });
          try {
            const response = await apiClient.post('/auth/register', data);
            const token = response.data?.data?.token;
            set({ isLoading: false, verificationToken: token });
            return { success: true, token };
          } catch (error) {
            toast.error(getErrorMessage(error, 'Registration failed'));
            set({ isLoading: false });
            return { success: false };
          }
        },

        verifyEmail: async (code: string, token: string) => {
          set({ isLoading: true });
          try {
            await apiClient.post('/auth/verify-email', { code, token });
            set({ isLoading: false, verificationToken: null });
            toast.success('Email verified successfully! Please login.');
            return true;
          } catch (error) {
            toast.error(getErrorMessage(error, 'Verification failed'));
            set({ isLoading: false });
            return false;
          }
        },

        resendVerification: async (email: string) => {
          set({ isLoading: true });
          try {
            const response = await apiClient.post('/auth/resend-verification', { email });
            const token = response.data?.data?.token;
            set({ isLoading: false, verificationToken: token });
            toast.success('Verification code resent!');
            return { success: true, token };
          } catch (error) {
            toast.error(getErrorMessage(error, 'Failed to resend code'));
            set({ isLoading: false });
            return { success: false };
          }
        },

        forgotPassword: async (email: string) => {
          set({ isLoading: true });
          try {
            const response = await apiClient.post('/auth/forgot-password', { email });
            const token = response.data?.data?.token;
            set({ isLoading: false });
            return { success: true, token };
          } catch (error) {
            toast.error(getErrorMessage(error, 'Failed to send reset code'));
            set({ isLoading: false });
            return { success: false };
          }
        },

        resetPassword: async (code: string, token: string, newPassword: string) => {
          set({ isLoading: true });
          try {
            await apiClient.post('/auth/reset-password', { code, token, newPassword });
            set({ isLoading: false });
            toast.success('Password reset successfully! Please login.');
            return true;
          } catch (error) {
            toast.error(getErrorMessage(error, 'Failed to reset password'));
            set({ isLoading: false });
            return false;
          }
        },

        logout: async () => {
          try {
            await apiClient.post('/auth/logout');
          } catch (e) {
            // Ignore error
          } finally {
            set({ user: null, token: null, refreshToken: null, isAuthenticated: false, profileFetched: false });
            localStorage.removeItem('cart-store');
            localStorage.removeItem('wishlist-store');
            toast.success('Logged out successfully');
          }
        },

        fetchProfile: async () => {
          const { token, profileFetched } = get();
          
          // Don't fetch if already fetched or no token
          if (!token || profileFetched) return;
          
          set({ isLoading: true });
          try {
            const response = await apiClient.get('/auth/profile');
            const user = response.data?.data || response.data;
            set({ user, isAuthenticated: true, isLoading: false, profileFetched: true });
          } catch (error) {
            console.error('Failed to fetch profile', error);
            // Mark as fetched even on error to prevent infinite retries
            set({ isLoading: false, profileFetched: true });
          }
        },

        setToken: (token: string) => {
          set({ token, isAuthenticated: true, profileFetched: false });
        },

        setTokens: (accessToken: string, refreshToken?: string) => {
          set({ token: accessToken, refreshToken, isAuthenticated: true, profileFetched: false });
        }
      }
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
        profileFetched: state.profileFetched 
      }),
    }
  )
);
