import { create } from 'zustand';
import { apiClient } from '../api/client';
import { toast } from 'sonner';

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconUrl?: string;
  isActive: boolean;
}

export interface ProductVariant {
  id: string;
  size: string;
  price: number;
  comparePrice?: number;
  stock: number;
}

export interface ProductImage {
  id: string;
  url: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  isFeatured: boolean;
  variants: ProductVariant[];
  images: ProductImage[];
  avgRating?: number;
  reviewsCount?: number;
}

interface ProductState {
  products: Product[];
  categories: Category[];
  isLoading: boolean;
  
  fetchProducts: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  createProduct: (data: any) => Promise<boolean>;
  updateProduct: (id: string, data: any) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  
  // Category Actions
  createCategory: (formData: FormData) => Promise<boolean>;
  updateCategory: (id: string, formData: FormData) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  categories: [],
  isLoading: false,

  fetchProducts: async () => {
    set({ isLoading: true });
    try {
      const response = await apiClient.get('/products');
      // Backend returns { success: true, message: "...", data: { products: [...], pagination: {...} } }
      const productsData = response.data?.data?.products || response.data?.data || response.data || [];
      set({ 
        products: Array.isArray(productsData) ? productsData : [], 
        isLoading: false 
      });
    } catch (error) {
      console.error('Failed to fetch products', error);
      set({ isLoading: false });
    }
  },

  fetchCategories: async () => {
    try {
      const response = await apiClient.get('/categories');
      // Backend returns { success: true, message: "...", data: [...] }
      const categoriesData = response.data?.data || response.data || [];
      set({ categories: Array.isArray(categoriesData) ? categoriesData : [] });
    } catch (error) {
      console.error('Failed to fetch categories', error);
    }
  },

  createProduct: async (data) => {
    try {
      await apiClient.post('/products', data);
      await get().fetchProducts();
      toast.success('Product created');
      return true;
    } catch (error) {
      toast.error('Failed to create product');
      return false;
    }
  },

  updateProduct: async (id, data) => {
    try {
      await apiClient.patch(`/products/${id}`, data);
      await get().fetchProducts();
      toast.success('Product updated');
      return true;
    } catch (error) {
      toast.error('Failed to update product');
      return false;
    }
  },

  deleteProduct: async (id) => {
    try {
      await apiClient.delete(`/products/${id}`);
      set({ products: get().products.filter(p => p.id !== id) });
      toast.success('Product deleted');
      return true;
    } catch (error) {
      toast.error('Failed to delete product');
      return false;
    }
  },

  // Category Implementations
  createCategory: async (formData) => {
    try {
      await apiClient.post('/categories', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await get().fetchCategories();
      toast.success('Category created');
      return true;
    } catch (error) {
      toast.error('Failed to create category');
      return false;
    }
  },

  updateCategory: async (id, formData) => {
    try {
      await apiClient.patch(`/categories/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await get().fetchCategories();
      toast.success('Category updated');
      return true;
    } catch (error) {
      toast.error('Failed to update category');
      return false;
    }
  },

  deleteCategory: async (id) => {
    try {
      await apiClient.delete(`/categories/${id}`);
      set({ categories: get().categories.filter(c => c.id !== id) });
      toast.success('Category deleted');
      return true;
    } catch (error) {
      toast.error('Failed to delete category');
      return false;
    }
  },
}));
