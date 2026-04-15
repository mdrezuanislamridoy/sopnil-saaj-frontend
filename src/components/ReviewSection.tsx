import { useEffect, useState } from "react"
import { Star, AlertCircle } from "lucide-react"
import { useReviewStore } from "../store/reviewStore"
import { useAuthStore } from "../store/authStore"
import { ReviewForm } from "./ReviewForm"
import { ReviewList } from "./ReviewList"
import { Card, CardContent } from "./ui/card"
import { Alert, AlertDescription } from "./ui/alert"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"
import { toast } from "sonner"

interface ReviewSectionProps {
  productId: string
  avgRating?: number
  reviewsCount?: number
}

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

export function ReviewSection({ productId, avgRating = 0, reviewsCount = 0 }: ReviewSectionProps) {
  const user = useAuthStore((state) => state.user)
  const {
    reviews,
    pagination,
    averageRating,
    isLoading,
    isSubmitting,
    error,
    getReviews,
    addReview,
    updateReview,
    deleteReview,
    clearError,
  } = useReviewStore()

  const [currentPage, setCurrentPage] = useState(1)
  const [editingReview, setEditingReview] = useState<Review | null>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)

  useEffect(() => {
    getReviews(productId, currentPage, 5)
  }, [productId, currentPage, getReviews])

  const handleAddReview = async (rating: number, comment?: string) => {
    try {
      await addReview(productId, rating, comment)
      await getReviews(productId, 1, 5)
      setCurrentPage(1)
    } catch (error) {
      console.error("Failed to add review:", error)
    }
  }

  const handleEditReview = (review: Review) => {
    setEditingReview(review)
    setShowEditDialog(true)
  }

  const handleUpdateReview = async (rating: number, comment?: string) => {
    if (!editingReview) return
    try {
      await updateReview(productId, editingReview.id, rating, comment)
      await getReviews(productId, currentPage, 5)
      setShowEditDialog(false)
      setEditingReview(null)
    } catch (error) {
      console.error("Failed to update review:", error)
    }
  }

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteReview(productId, reviewId)
      await getReviews(productId, currentPage, 5)
    } catch (error) {
      console.error("Failed to delete review:", error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <div className="flex items-center gap-6">
        <div className="text-center">
          <div className="text-4xl font-bold text-primary">{averageRating || avgRating}</div>
          <div className="flex items-center gap-1 mt-1 justify-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < Math.floor(averageRating || avgRating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {pagination.totalReviews || reviewsCount} reviews
          </p>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{error}</span>
            <button onClick={clearError} className="text-xs underline">
              Dismiss
            </button>
          </AlertDescription>
        </Alert>
      )}

      {/* Review Form */}
      {user ? (
        <Card>
          <CardContent className="pt-6">
            <h3 className="font-semibold text-lg mb-4">Share Your Review</h3>
            <ReviewForm
              productId={productId}
              onSubmit={handleAddReview}
              isSubmitting={isSubmitting}
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">
              Please <a href="/login" className="text-primary underline">log in</a> to submit a review.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="font-semibold text-lg mb-4">Customer Reviews</h3>
          <ReviewList
            reviews={reviews}
            isLoading={isLoading}
            currentPage={currentPage}
            totalPages={pagination.totalPages}
            onPageChange={setCurrentPage}
            onEdit={handleEditReview}
            onDelete={handleDeleteReview}
            currentUserId={user?.id}
            isDeleting={isSubmitting}
          />
        </CardContent>
      </Card>

      {/* Edit Review Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Your Review</DialogTitle>
          </DialogHeader>
          {editingReview && (
            <ReviewForm
              productId={productId}
              onSubmit={handleUpdateReview}
              isSubmitting={isSubmitting}
              initialRating={editingReview.rating}
              initialComment={editingReview.comment}
              isEditing
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
