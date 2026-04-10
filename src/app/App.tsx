import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { useAuthStore } from './store/authStore';
import { useCartStore } from './store/cartStore';
import { useProductStore } from './store/productStore';
import { useWishlistStore } from './store/wishlistStore';

export default function App() {
  const fetchProfile = useAuthStore(state => state.fetchProfile);
  const fetchCart = useCartStore(state => state.fetchCart);
  const fetchCategories = useProductStore(state => state.fetchCategories);
  const fetchWishlist = useWishlistStore(state => state.fetchWishlist);
  const token = useAuthStore(state => state.token);

  useEffect(() => {
    // Basic data
    fetchCategories();

    // Sensitive data if token exists
    if (token) {
      fetchProfile();
      fetchCart();
      fetchWishlist();
    }
  }, [token, fetchProfile, fetchCart, fetchCategories, fetchWishlist]);

  return <RouterProvider router={router} />;
}
