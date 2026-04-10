import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '../api/client';
import { useAuthStore } from './authStore';
import { Product } from './productStore';
import { toast } from 'sonner';

interface WishlistState {
  wishlist: Product[];
  isLoading: boolean;
  
  fetchWishlist: () => Promise<void>;
  addToWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  clearLocalWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      wishlist: [],
      isLoading: false,

      fetchWishlist: async () => {
        const isAuth = useAuthStore.getState().isAuthenticated;
        if (!isAuth) {
          set({ wishlist: [] });
          return;
        }
        
        set({ isLoading: true });
        try {
          const response = await apiClient.get('/wishlists');
          const items = response.data?.data?.items || response.data?.items || [];
          const products = items.map((item: any) => item.product || item);
          
          set({ wishlist: products, isLoading: false });
        } catch (error) {
          console.error('Failed to fetch wishlist', error);
          set({ isLoading: false });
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

        set((state) => ({ wishlist: [...state.wishlist, product] }));
        toast.success('Added to wishlist');

        try {
          await apiClient.post('/wishlists', { productId: product.id });
        } catch (error) {
          console.error('Failed to add to backend wishlist', error);
        }
      },

      removeFromWishlist: async (productId) => {
        const isAuth = useAuthStore.getState().isAuthenticated;
        if (!isAuth) return;
        
        set((state) => ({
          wishlist: state.wishlist.filter(item => item.id !== productId)
        }));

        try {
          await apiClient.delete(`/wishlists/${productId}`);
        } catch (error) {
          console.error('Failed to remove from backend wishlist', error);
        }
      },
      
      clearLocalWishlist: () => set({ wishlist: [] })
    }),
    {
      name: 'wishlist-store',
    }
  )
);
