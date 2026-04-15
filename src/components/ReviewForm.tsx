import { useState } from "react"
import { Star, Loader2 } from "lucide-react"
import { Button } from "./ui/button"
import { Textarea } from "./ui/textarea"
import { toast } from "sonner"

interface ReviewFormProps {
  productId: string
  onSubmit: (rating: number, comment?: string) => Promise<void>
  isSubmitting?: boolean
  initialRating?: number
  initialComment?: string
  isEditing?: boolean
}

export function ReviewForm({
  productId,
  onSubmit,
  isSubmitting = false,
  initialRating = 0,
  initialComment = "",
  isEditing = false,
}: ReviewFormProps) {
  const [rating, setRating] = useState(initialRating)
  const [comment, setComment] = useState(initialComment)
  const [hoveredRating, setHoveredRating] = useState(0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (rating === 0) {
      toast.error("Please select a rating")
      return
    }
    try {
      await onSubmit(rating, comment)
      if (!isEditing) {
        setRating(0)
        setComment("")
      }
      toast.success(isEditing ? "Review updated successfully" : "Review submitted successfully")
    } catch (error) {
      toast.error(isEditing ? "Failed to update review" : "Failed to submit review")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-lg bg-muted/30">
      <div>
        <label className="block text-sm font-semibold mb-2">Rating</label>
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setRating(i + 1)}
              onMouseEnter={() => setHoveredRating(i + 1)}
              onMouseLeave={() => setHoveredRating(0)}
              className="transition-transform hover:scale-110"
            >
              <Star
                className={`h-6 w-6 ${
                  i < (hoveredRating || rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold mb-2">Comment (Optional)</label>
        <Textarea
          placeholder="Share your experience with this product..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={4}
          disabled={isSubmitting}
        />
        <p className="text-xs text-muted-foreground mt-1">{comment.length}/500</p>
      </div>

      <Button type="submit" disabled={isSubmitting || rating === 0} className="w-full">
        {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
        {isEditing ? "Update Review" : "Submit Review"}
      </Button>
    </form>
  )
}
