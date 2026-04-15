import { create } from "zustand"
import { apiClient } from "../api/client"

interface Review {
  id: string
  rating: number
  comment?: string
  createdAt: string
  user: {
    id: string
    name: string
    profilePic?: string
  }
}

interface ReviewResponse {
  reviews: Review[]
  pagination: {
    page: number
    limit: number
    totalReviews: number
    totalPages: number
  }
  averageRating: number
}

interface ReviewStore {
  reviews: Review[]
  pagination: { page: number; limit: number; totalReviews: number; totalPages: number }
  averageRating: number
  isLoading: boolean
  isSubmitting: boolean
  error: string | null
  getReviews: (productId: string, page: number, limit: number) => Promise<void>
  addReview: (productId: string, rating: number, comment?: string) => Promise<void>
  updateReview: (productId: string, reviewId: string, rating: number, comment?: string) => Promise<void>
  deleteReview: (productId: string, reviewId: string) => Promise<void>
  clearError: () => void
}

export const useReviewStore = create<ReviewStore>((set) => ({
  reviews: [],
  pagination: { page: 1, limit: 5, totalReviews: 0, totalPages: 1 },
  averageRating: 0,
  isLoading: false,
  isSubmitting: false,
  error: null,

  getReviews: async (productId: string, page: number, limit: number) => {
    set({ isLoading: true, error: null })
    try {
      const { data } = await apiClient.get<{ data: ReviewResponse }>(
        `/products/${productId}/reviews`,
        { params: { page, limit } }
      )
      set({
        reviews: data.data.reviews,
        pagination: data.data.pagination,
        averageRating: data.data.averageRating,
      })
    } catch (error: any) {
      set({ error: error.response?.data?.message || "Failed to fetch reviews" })
    } finally {
      set({ isLoading: false })
    }
  },

  addReview: async (productId: string, rating: number, comment?: string) => {
    set({ isSubmitting: true, error: null })
    try {
      await apiClient.post(`/products/${productId}/reviews`, {
        rating,
        comment,
      })
      set({ isSubmitting: false })
    } catch (error: any) {
      set({ error: error.response?.data?.message || "Failed to submit review", isSubmitting: false })
      throw error
    }
  },

  updateReview: async (productId: string, reviewId: string, rating: number, comment?: string) => {
    set({ isSubmitting: true, error: null })
    try {
      await apiClient.patch(`/products/${productId}/reviews/${reviewId}`, {
        rating,
        comment,
      })
      set({ isSubmitting: false })
    } catch (error: any) {
      set({ error: error.response?.data?.message || "Failed to update review", isSubmitting: false })
      throw error
    }
  },

  deleteReview: async (productId: string, reviewId: string) => {
    set({ isSubmitting: true, error: null })
    try {
      await apiClient.delete(`/products/${productId}/reviews/${reviewId}`)
      set((state) => ({
        reviews: state.reviews.filter((r) => r.id !== reviewId),
        isSubmitting: false,
      }))
    } catch (error: any) {
      set({ error: error.response?.data?.message || "Failed to delete review", isSubmitting: false })
      throw error
    }
  },

  clearError: () => set({ error: null }),
}))
