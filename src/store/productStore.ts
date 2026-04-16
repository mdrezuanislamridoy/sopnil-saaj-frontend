import { create } from "zustand";
import { apiClient, getErrorMessage } from "../api/client";
import { toast } from "sonner";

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
  color?: string;
  stock: number;
}

export interface ProductImage {
  id: string;
  url: string;
  order?: number;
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
  fetchProducts: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  createProduct: (data: any) => Promise<boolean>;
  updateProduct: (id: string, data: any) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<boolean>;
  createCategory: (formData: FormData) => Promise<boolean>;
  updateCategory: (id: string, formData: FormData) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  categories: [],
  isLoading: false,
  error: null,

  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get("/products");
      const productsData =
        response.data?.data?.products ||
        response.data?.data ||
        response.data ||
        [];
      
      // Ensure images are sorted by order
      const sortedProducts = Array.isArray(productsData) 
        ? productsData.map(product => ({
            ...product,
            images: (product.images || []).sort((a: ProductImage, b: ProductImage) => 
              (a.order ?? 0) - (b.order ?? 0)
            )
          }))
        : [];
      
      set({
        products: sortedProducts,
        isLoading: false,
      });
    } catch (error) {
      const msg = getErrorMessage(error, "Failed to load products");
      console.error("Failed to fetch products:", msg);
      set({ isLoading: false, error: msg });
    }
  },

  fetchCategories: async () => {
    try {
      const response = await apiClient.get("/categories");
      const categoriesData = response.data?.data || response.data || [];
      set({
        categories: Array.isArray(categoriesData) ? categoriesData : [],
      });
    } catch (error) {
      const msg = getErrorMessage(error, "Failed to load categories");
      console.error("Failed to fetch categories:", msg);
    }
  },

  createProduct: async (data) => {
    try {
      await apiClient.post("/products", data);
      toast.success("Product created");
      await get().fetchProducts();
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to create product"));
      return false;
    }
  },

  updateProduct: async (id, data) => {
    try {
      await apiClient.patch(`/products/${id}`, data);
      toast.success("Product updated");
      await get().fetchProducts();
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to update product"));
      return false;
    }
  },

  deleteProduct: async (id) => {
    try {
      await apiClient.delete(`/products/${id}`);
      set({ products: get().products.filter((p) => p.id !== id) });
      toast.success("Product deleted");
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to delete product"));
      return false;
    }
  },

  createCategory: async (formData) => {
    try {
      await apiClient.post("/categories", formData);
      await get().fetchCategories();
      toast.success("Category created");
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to create category"));
      return false;
    }
  },

  updateCategory: async (id, formData) => {
    try {
      await apiClient.patch(`/categories/${id}`, formData);
      await get().fetchCategories();
      toast.success("Category updated");
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to update category"));
      return false;
    }
  },

  deleteCategory: async (id) => {
    try {
      await apiClient.delete(`/categories/${id}`);
      set({ categories: get().categories.filter((c) => c.id !== id) });
      toast.success("Category deleted");
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to delete category"));
      return false;
    }
  },
}));
