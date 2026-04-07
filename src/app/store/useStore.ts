import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Product {
  id: string;
  name: string;
  nameBangla: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  image: string;
  images?: string[];
  category: string;
  rating: number;
  reviews: number;
  sizes?: string[];
  colors?: string[];
  description: string;
  inStock: boolean;
  isFeatured?: boolean;
  isTrending?: boolean;
  isNewArrival?: boolean;
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  addresses?: Address[];
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  isDefault: boolean;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  date: string;
  address: Address;
  paymentMethod: 'cod' | 'sslcommerz';
  trackingSteps: {
    label: string;
    completed: boolean;
    date?: string;
  }[];
}

interface StoreState {
  cart: CartItem[];
  wishlist: Product[];
  user: User | null;
  orders: Order[];
  isAuthenticated: boolean;
  
  // Cart actions
  addToCart: (product: Product, quantity?: number, size?: string, color?: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Wishlist actions
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  
  // User actions
  login: (user: User) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  
  // Order actions
  addOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      cart: [],
      wishlist: [],
      user: null,
      orders: [],
      isAuthenticated: false,
      
      addToCart: (product, quantity = 1, size, color) => 
        set((state) => {
          const existingItem = state.cart.find(
            item => item.id === product.id && item.selectedSize === size && item.selectedColor === color
          );
          
          if (existingItem) {
            return {
              cart: state.cart.map(item =>
                item.id === product.id && item.selectedSize === size && item.selectedColor === color
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              )
            };
          }
          
          return {
            cart: [...state.cart, { ...product, quantity, selectedSize: size, selectedColor: color }]
          };
        }),
      
      removeFromCart: (productId) =>
        set((state) => ({
          cart: state.cart.filter(item => item.id !== productId)
        })),
      
      updateCartQuantity: (productId, quantity) =>
        set((state) => ({
          cart: state.cart.map(item =>
            item.id === productId ? { ...item, quantity } : item
          )
        })),
      
      clearCart: () => set({ cart: [] }),
      
      addToWishlist: (product) =>
        set((state) => {
          if (state.wishlist.find(item => item.id === product.id)) {
            return state;
          }
          return { wishlist: [...state.wishlist, product] };
        }),
      
      removeFromWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.filter(item => item.id !== productId)
        })),
      
      login: (user) => set({ user, isAuthenticated: true }),
      
      logout: () => set({ user: null, isAuthenticated: false, cart: [], wishlist: [] }),
      
      updateUser: (userData) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null
        })),
      
      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders]
        })),
      
      updateOrderStatus: (orderId, status) =>
        set((state) => ({
          orders: state.orders.map(order =>
            order.id === orderId ? { ...order, status } : order
          )
        })),
    }),
    {
      name: 'swapnil-saj-store',
    }
  )
);
