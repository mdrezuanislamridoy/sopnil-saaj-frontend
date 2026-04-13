import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient, getErrorMessage } from '../api/client';
import { useAuthStore } from './authStore';
import { Product } from './productStore';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

interface WishlistState {
  wishlist: Product[];
  isLoading: boolean;
  error: string | null;
  wishlistFetched: boolean;
}

interface WishlistActions {
  fetchWishlist: () => Promise<void>;
  addToWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  clearLocalWishlist: () => void;
}

export const useWishlistStore = create<WishlistState & { actions: WishlistActions }>()(
  persist(
    (set, get) => ({
      wishlist: [],
      isLoading: false,
      error: null,
      wishlistFetched: false,

      actions: {
        fetchWishlist: async () => {
          const isAuth = useAuthStore.getState().isAuthenticated;
          const { wishlistFetched } = get();
          
          if (!isAuth) {
            set({ wishlist: [], wishlistFetched: true });
            return;
          }

          // Don't fetch if already fetched
          if (wishlistFetched) return;

          set({ isLoading: true, error: null });
          try {
            const response = await apiClient.get('/wishlists');
            const items = response.data?.data?.items || response.data?.items || [];
            const products = items.map((item: any) => item.product || item);
            set({ wishlist: products, isLoading: false, wishlistFetched: true });
          } catch (error) {
            const axiosErr = error as AxiosError;
            // 404 = backend endpoint not yet deployed; silently fall back to local state
            if (axiosErr.response?.status === 404) {
              set({ isLoading: false, wishlistFetched: true });
              return;
            }
            const msg = getErrorMessage(error, 'Failed to load wishlist');
            console.error('Failed to fetch wishlist:', msg);
            set({ isLoading: false, error: msg, wishlistFetched: true });
          }
        },

        addToWishlist: async (product) => {
          const isAuth = useAuthStore.getState().isAuthenticated;
          if (!isAuth) {
            toast.error('Please login to use the wishlist');
            return;
          }

          const existing = get().wishlist.find(p => p.id === product.id);
          if (existing) return;

          // Optimistically update UI first
          set((state) => ({ wishlist: [...state.wishlist, product] }));
          toast.success('Added to wishlist');

          try {
            await apiClient.post('/wishlists', { productId: product.id });
          } catch (error) {
            const axiosErr = error as AxiosError;
            // 404 = endpoint not yet available; keep local copy, don't confuse the user
            if (axiosErr.response?.status === 404) return;
            const msg = getErrorMessage(error, 'Could not sync wishlist');
            console.error('Failed to add to backend wishlist:', msg);
            // Don't show a toast here — the item IS in local wishlist, just not synced
          }
        },

        removeFromWishlist: async (productId) => {
          const isAuth = useAuthStore.getState().isAuthenticated;
          if (!isAuth) return;

          // Optimistically remove from UI
          set((state) => ({
            wishlist: state.wishlist.filter(item => item.id !== productId),
          }));
          toast.success('Removed from wishlist');

          try {
            await apiClient.delete(`/wishlists/${productId}`);
          } catch (error) {
            const axiosErr = error as AxiosError;
            if (axiosErr.response?.status === 404) return;
            const msg = getErrorMessage(error, 'Could not sync wishlist');
            console.error('Failed to remove from backend wishlist:', msg);
          }
        },

        clearLocalWishlist: () => set({ wishlist: [], error: null, wishlistFetched: false }),
      }
    }),
    {
      name: 'wishlist-store',
    }
  )
);
