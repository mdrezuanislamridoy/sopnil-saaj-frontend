import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { useAuthStore } from './store/authStore';
import { useCartStore } from './store/cartStore';
import { useProductStore } from './store/productStore';
import { useWishlistStore } from './store/wishlistStore';

export default function App() {
  const authStore = useAuthStore();
  const cartStore = useCartStore();
  const productStore = useProductStore();
  const wishlistStore = useWishlistStore();

  const token = authStore.token;
  const authLoading = authStore.isLoading;
  const cartLoading = cartStore.isLoading;
  const categoriesPresent = productStore.categories.length > 0;

  useEffect(() => {
    const { fetchProfile } = authStore.actions || {};
    const { fetchCart } = cartStore.actions || {};
    const { fetchCategories } = productStore.actions || {};
    const { fetchWishlist } = wishlistStore.actions || {};

    // Basic data
    if (!categoriesPresent && typeof fetchCategories === 'function') {
      fetchCategories();
    }

    // Sensitive data if token exists
    if (token) {
      if (!authLoading && typeof fetchProfile === 'function') fetchProfile();
      if (!cartLoading && typeof fetchCart === 'function') fetchCart();
      if (typeof fetchWishlist === 'function') fetchWishlist();
    }
  }, [
    token, 
    authStore.actions, 
    cartStore.actions, 
    productStore.actions, 
    wishlistStore.actions, 
    categoriesPresent, 
    authLoading, 
    cartLoading
  ]);

  return <RouterProvider router={router} />;
}


