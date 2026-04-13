import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';

import { useAuthStore } from './store/authStore';
import { useCartStore } from './store/cartStore';
import { useProductStore } from './store/productStore';
import { useWishlistStore } from './store/wishlistStore';

export default function App() {
  // ✅ Auth
  const token = useAuthStore((s) => s.token);
  const authLoading = useAuthStore((s) => s.isLoading);
  const profileFetched = useAuthStore((s) => s.profileFetched);
  const fetchProfile = useAuthStore((s) => s.fetchProfile);

  // ✅ Cart
  const fetchCart = useCartStore((s) => s.fetchCart);

  // ✅ Product
  const categoriesPresent = useProductStore((s) => s.categories.length > 0);
  const fetchCategories = useProductStore((s) => s.fetchCategories);

  // ✅ Wishlist
  const fetchWishlist = useWishlistStore((s) => s.fetchWishlist);

  useEffect(() => {
    // 🔹 Public data (no auth needed)
    if (!categoriesPresent) {
      fetchCategories();
    }

    // 🔹 Private data (needs token)
    if (token) {
      if (!profileFetched && !authLoading) {
        fetchProfile();
      }

      fetchCart();
      fetchWishlist();
    }
  }, [
    token,
    categoriesPresent,
    profileFetched,
    authLoading,
    fetchProfile,
    fetchCart,
    fetchCategories,
    fetchWishlist,
  ]);

  return <RouterProvider router={router} />;
}
