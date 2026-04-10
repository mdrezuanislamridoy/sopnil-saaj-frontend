import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '../api/client';
import { useAuthStore } from './authStore';
import { Product, ProductVariant } from './productStore';
import { toast } from 'sonner';

export interface CartItem {
  id: string; // CartItem ID from backend
  productId: string;
  variantId: string;
  quantity: number;
  product: Product;
  variant: ProductVariant;
}

interface CartState {
  cart: CartItem[];
  isLoading: boolean;

  fetchCart: () => Promise<void>;
  addToCart: (product: Product, quantity?: number, variantId?: string) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  clearLocalCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: [],
      isLoading: false,

      fetchCart: async () => {
        const isAuth = useAuthStore.getState().isAuthenticated;
        if (!isAuth) {
          set({ cart: [] });
          return;
        }
        
        set({ isLoading: true });
        try {
          const response = await apiClient.get('/cart');
          // Backend returns { success: true, message: "...", data: { id, items: [...], ... } }
          const cartData = response.data?.data || response.data;
          const items = cartData?.items || [];
          
          set({ cart: items, isLoading: false });
        } catch (error) {
          console.error('Failed to fetch cart', error);
          set({ isLoading: false });
        }
      },

      addToCart: async (product, quantity = 1, variantId) => {
        const isAuth = useAuthStore.getState().isAuthenticated;
        if (!isAuth) {
          toast.error('Please login to add items to cart');
          return;
        }

        const vId = variantId || product.variants?.[0]?.id;
        if (!vId) {
          toast.error('Please select a size/variant');
          return;
        }

        try {
          set({ isLoading: true });
          await apiClient.post('/cart/items', {
            productId: product.id,
            variantId: vId,
            quantity
          });
          // Directly fetch the accurate state from API
          await get().fetchCart();
          toast.success('Added to cart');
        } catch (error) {
          console.error('Failed to add to backend cart', error);
          toast.error('Failed to add item to cart');
          set({ isLoading: false });
        }
      },

      removeFromCart: async (itemId) => {
        const isAuth = useAuthStore.getState().isAuthenticated;
        if (!isAuth) return;
        
        try {
          // Optimistically remove from UI
          const previousCart = get().cart;
          set({ cart: previousCart.filter(item => item.id !== itemId) });

          await apiClient.delete(`/cart/items/${itemId}`);
          // Re-fetch to be safe and ensure everything is synced
          await get().fetchCart();
        } catch (error) {
          console.error('Failed to remove from backend cart', error);
          toast.error('Failed to remove item');
          // Revert if failed
          await get().fetchCart();
        }
      },

      updateCartQuantity: async (itemId, quantity) => {
        const isAuth = useAuthStore.getState().isAuthenticated;
        if (!isAuth) return;
        
        try {
          // Optimistically update UI
          set({
            cart: get().cart.map(item =>
              item.id === itemId ? { ...item, quantity } : item
            )
          });

          await apiClient.patch(`/cart/items/${itemId}`, { quantity });
          // No need to full fetch if simple quantity change, but can do if desired
        } catch (error) {
          console.error('Failed to update backend cart quantity', error);
          await get().fetchCart(); // Revert on failure
        }
      },

      clearCart: async () => {
        const isAuth = useAuthStore.getState().isAuthenticated;
        if (!isAuth) {
          set({ cart: [] });
          return;
        }

        try {
          set({ cart: [] });
          await apiClient.delete('/cart');
        } catch (error) {
          console.error('Failed to clear backend cart', error);
          await get().fetchCart();
        }
      },

      clearLocalCart: () => set({ cart: [] })
    }),
    {
      name: 'cart-store',
    }
  )
);
