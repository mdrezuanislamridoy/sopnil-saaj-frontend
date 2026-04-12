import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { useAuthStore } from './store/authStore';
import { useCartStore } from './store/cartStore';
import { useProductStore } from './store/productStore';
import { useWishlistStore } from './store/wishlistStore';

export default function App() {
  const fetchProfile = useAuthStore(state => state.actions.fetchProfile);
  const fetchCart = useCartStore(state => state.actions.fetchCart);
  const fetchCategories = useProductStore(state => state.actions.fetchCategories);
  const fetchWishlist = useWishlistStore(state => state.actions.fetchWishlist);
  const token = useAuthStore(state => state.token);
  const authLoading = useAuthStore(state => state.isLoading);
  const cartLoading = useCartStore(state => state.isLoading);
  const categoriesPresent = useProductStore(state => state.categories.length > 0);

  useEffect(() => {
    // Basic data
    if (!categoriesPresent) {
      fetchCategories();
    }

    // Sensitive data if token exists
    if (token) {
      if (!authLoading) fetchProfile();
      if (!cartLoading) fetchCart();
      fetchWishlist();
    }
  }, [token, fetchProfile, fetchCart, fetchCategories, fetchWishlist, categoriesPresent, authLoading, cartLoading]);

  return <RouterProvider router={router} />;
}


