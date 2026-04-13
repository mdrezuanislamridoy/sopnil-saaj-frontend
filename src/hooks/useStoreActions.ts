import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';
import { useProductStore } from '../store/productStore';

export function useStoreActions() {
  return {
    auth: {
      logout: useAuthStore((s) => s.logout),
      fetchProfile: useAuthStore((s) => s.fetchProfile),
      login: useAuthStore((s) => s.login),
    },
    cart: {
      fetchCart: useCartStore((s) => s.fetchCart),
      addToCart: useCartStore((s) => s.addToCart),
      removeFromCart: useCartStore((s) => s.removeFromCart),
      updateQuantity: useCartStore((s) => s.updateCartQuantity),
    },
    wishlist: {
      fetchWishlist: useWishlistStore((s) => s.fetchWishlist),
      addToWishlist: useWishlistStore((s) => s.addToWishlist),
      removeFromWishlist: useWishlistStore((s) => s.removeFromWishlist),
    },
    product: {
      fetchProducts: useProductStore((s) => s.fetchProducts),
      fetchCategories: useProductStore((s) => s.fetchCategories),
    },
  };
}
