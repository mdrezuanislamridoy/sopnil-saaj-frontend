import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient, getErrorMessage } from '../api/client';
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
  error: string | null;
  cartFetched: boolean;
}

interface CartActions {
  fetchCart: () => Promise<void>;
  addToCart: (product: Product, quantity?: number, variantId?: string) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  clearLocalCart: () => void;
}

export const useCartStore = create<CartState & { actions: CartActions }>()(
  persist(
    (set, get) => ({
      cart: [],
      isLoading: false,
      error: null,
      cartFetched: false,

      actions: {
        fetchCart: async () => {
          const isAuth = useAuthStore.getState().isAuthenticated;
          const { cartFetched } = get();
          
          if (!isAuth) {
            set({ cart: [], cartFetched: true });
            return;
          }

          // Don't fetch if already fetched
          if (cartFetched) return;

          set({ isLoading: true, error: null });
          try {
            const response = await apiClient.get('/cart');
            const cartData = response.data?.data || response.data;
            const items = cartData?.items || [];
            set({ cart: items, isLoading: false, cartFetched: true });
          } catch (error) {
            const msg = getErrorMessage(error, 'Failed to load cart');
            console.error('Failed to fetch cart:', msg);
            set({ isLoading: false, cartFetched: true, error: msg });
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
              quantity,
            });
            // Refetch cart after adding
            set({ cartFetched: false });
            await get().actions.fetchCart();
            toast.success('Added to cart');
          } catch (error) {
            const msg = getErrorMessage(error, 'Failed to add item to cart');
            console.error('Failed to add to backend cart:', msg);
            toast.error(msg);
            set({ isLoading: false });
          }
        },

        removeFromCart: async (itemId) => {
          const isAuth = useAuthStore.getState().isAuthenticated;
          if (!isAuth) return;

          // Optimistically remove from UI
          const previousCart = get().cart;
          set({ cart: previousCart.filter(item => item.id !== itemId) });

          try {
            await apiClient.delete(`/cart/items/${itemId}`);
            toast.success('Item removed from cart');
          } catch (error) {
            const msg = getErrorMessage(error, 'Failed to remove item');
            console.error('Failed to remove from backend cart:', msg);
            toast.error(msg);
            // Revert on failure
            set({ cartFetched: false });
            await get().actions.fetchCart();
          }
        },

        updateCartQuantity: async (itemId, quantity) => {
          const isAuth = useAuthStore.getState().isAuthenticated;
          if (!isAuth) return;

          // Optimistically update UI
          set({
            cart: get().cart.map(item =>
              item.id === itemId ? { ...item, quantity } : item
            ),
          });

          try {
            await apiClient.patch(`/cart/items/${itemId}`, { quantity });
          } catch (error) {
            const msg = getErrorMessage(error, 'Failed to update quantity');
            console.error('Failed to update backend cart quantity:', msg);
            toast.error(msg);
            set({ cartFetched: false });
            await get().actions.fetchCart(); // Revert on failure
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
            const msg = getErrorMessage(error, 'Failed to clear cart');
            console.error('Failed to clear backend cart:', msg);
            set({ cartFetched: false });
            await get().actions.fetchCart();
          }
        },

        clearLocalCart: () => set({ cart: [], error: null, cartFetched: false }),
      }
    }),
    {
      name: 'cart-store',
    }
  )
);
