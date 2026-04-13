import { create } from 'zustand';
import { apiClient, getErrorMessage } from '../api/client';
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
  error: string | null;
}

interface ProductActions {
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

export const useProductStore = create<ProductState & { actions: ProductActions }>((set, get) => ({
  products: [],
  categories: [],
  isLoading: false,
  error: null,

  actions: {
    fetchProducts: async () => {
      set({ isLoading: true, error: null });
      try {
        const response = await apiClient.get('/products');
        const productsData = response.data?.data?.products || response.data?.data || response.data || [];
        set({
          products: Array.isArray(productsData) ? productsData : [],
          isLoading: false,
        });
      } catch (error) {
        const msg = getErrorMessage(error, 'Failed to load products');
        console.error('Failed to fetch products:', msg);
        set({ isLoading: false, error: msg });
      }
    },

    fetchCategories: async () => {
      try {
        const response = await apiClient.get('/categories');
        const categoriesData = response.data?.data || response.data || [];
        set({ categories: Array.isArray(categoriesData) ? categoriesData : [] });
      } catch (error) {
        const msg = getErrorMessage(error, 'Failed to load categories');
        console.error('Failed to fetch categories:', msg);
      }
    },

    createProduct: async (data) => {
      try {
        await apiClient.post('/products', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        await get().actions.fetchProducts();
        toast.success('Product created');
        return true;
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to create product'));
        return false;
      }
    },

    updateProduct: async (id, data) => {
      try {
        await apiClient.patch(`/products/${id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        await get().actions.fetchProducts();
        toast.success('Product updated');
        return true;
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to update product'));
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
        toast.error(getErrorMessage(error, 'Failed to delete product'));
        return false;
      }
    },

    // Category Implementations
    createCategory: async (formData) => {
      try {
        await apiClient.post('/categories', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        await get().actions.fetchCategories();
        toast.success('Category created');
        return true;
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to create category'));
        return false;
      }
    },

    updateCategory: async (id, formData) => {
      try {
        await apiClient.patch(`/categories/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        await get().actions.fetchCategories();
        toast.success('Category updated');
        return true;
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to update category'));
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
        toast.error(getErrorMessage(error, 'Failed to delete category'));
        return false;
      }
    },
  }
}));

