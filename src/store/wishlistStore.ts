import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient, getErrorMessage } from '../api/client';
import { useAuthStore } from './authStore';
import { Product } from './productStore';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

interface WishlistItem {
  id: string;
  product: Product;
}

interface WishlistState {
  wishlist: Product[];
  wishlistItems: WishlistItem[];
  isLoading: boolean;
  error: string | null;
  fetchWishlist: () => Promise<void>;
  addToWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  clearLocalWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      wishlist: [],
      wishlistItems: [],
      isLoading: false,
      error: null,

      fetchWishlist: async () => {
        const isAuth = useAuthStore.getState().isAuthenticated;
        
        if (!isAuth) {
          set({ wishlist: [], wishlistItems: [] });
          return;
        }

        set({ isLoading: true, error: null });
        try {
          const response = await apiClient.get('/wishlists');
          const wishlistData = response.data?.data;
          const items = wishlistData?.items || [];
          const products = items.map((item: WishlistItem) => item.product);
          set({ wishlist: products, wishlistItems: items, isLoading: false });
        } catch (error) {
          const axiosErr = error as AxiosError;
          if (axiosErr.response?.status === 404) {
            set({ isLoading: false });
            return;
          }
          const msg = getErrorMessage(error, 'Failed to load wishlist');
          console.error('Failed to fetch wishlist:', msg);
          set({ isLoading: false, error: msg });
        }
      },

      addToWishlist: async (product) => {
        const isAuth = useAuthStore.getState().isAuthenticated;
        if (!isAuth) {
          toast.error('Please login to use the wishlist');
          return;
        }

        const existing = get().wishlist.find(p => p.id === product.id);
        if (existing) {
          toast.info('Already in wishlist');
          return;
        }

        // Optimistic update
        set((state) => ({ wishlist: [...state.wishlist, product] }));
        toast.success('Added to wishlist');

        try {
          await apiClient.post('/wishlists/items', { productId: product.id });
          // Refresh wishlist to get the item ID
          await get().fetchWishlist();
        } catch (error) {
          // Revert on error
          set((state) => ({
            wishlist: state.wishlist.filter(item => item.id !== product.id),
          }));
          const axiosErr = error as AxiosError;
          if (axiosErr.response?.status === 404) {
            toast.error('Product not found');
            return;
          }
          if (axiosErr.response?.status === 400) {
            toast.error('Already in wishlist');
            return;
          }
          const msg = getErrorMessage(error, 'Failed to add to wishlist');
          console.error('Failed to add to backend wishlist:', msg);
          toast.error(msg);
        }
      },

      removeFromWishlist: async (productId) => {
        const isAuth = useAuthStore.getState().isAuthenticated;
        if (!isAuth) return;

        // Find the wishlist item ID
        const wishlistItem = get().wishlistItems.find(item => item.product.id === productId);
        if (!wishlistItem) {
          set((state) => ({
            wishlist: state.wishlist.filter(item => item.id !== productId),
          }));
          return;
        }

        // Optimistic update
        set((state) => ({
          wishlist: state.wishlist.filter(item => item.id !== productId),
          wishlistItems: state.wishlistItems.filter(item => item.id !== wishlistItem.id),
        }));
        toast.success('Removed from wishlist');

        try {
          await apiClient.delete(`/wishlists/items/${wishlistItem.id}`);
        } catch (error) {
          // Revert on error
          set((state) => ({
            wishlist: [...state.wishlist, get().wishlist.find(p => p.id === productId) || { id: productId } as Product],
            wishlistItems: [...state.wishlistItems, wishlistItem],
          }));
          const axiosErr = error as AxiosError;
          if (axiosErr.response?.status === 404) return;
          const msg = getErrorMessage(error, 'Failed to remove from wishlist');
          console.error('Failed to remove from backend wishlist:', msg);
          toast.error(msg);
        }
      },

      clearLocalWishlist: () => set({ wishlist: [], wishlistItems: [], error: null }),
    }),
    {
      name: 'wishlist-store',
      partialize: (state) => ({
        wishlist: state.wishlist,
        wishlistItems: state.wishlistItems,
      }),
    }
  )
);
