import Link from "next/link";
import { DeleteReviewButton } from "@/components/admin/DeleteReviewButton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatDate } from "@/lib/date-ranges";
import { getAllReviews } from "@/lib/services/review.service";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await getAllReviews(100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-stone-900">Reviews</h2>
        <span className="text-sm text-stone-500">
          {reviews.length} review{reviews.length === 1 ? "" : "s"}
        </span>
      </div>

      {reviews.length === 0 ? (
        <Card className="p-6 text-sm text-stone-500">No reviews found.</Card>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <Card key={review._id} className="space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-stone-900">
                      {review.userName}
                    </span>
                    <span className="text-amber-600">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </span>
                    {review.verifiedPurchase ? (
                      <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
                        Verified Purchase
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-stone-500">
                    Product:{" "}
                    <Link
                      href={`/products/${review.productId}`}
                      className="font-medium text-orange-700 hover:underline"
                    >
                      {review.productName || review.productId}
                    </Link>{" "}
                    {review.createdAt ? `• ${formatDate(review.createdAt)}` : ""}
                  </p>
                </div>

                {review._id ? (
                  <DeleteReviewButton
                    reviewId={review._id}
                    productId={review.productId}
                  />
                ) : null}
              </div>

              {review.title ? (
                <p className="text-sm font-medium text-stone-900">
                  {review.title}
                </p>
              ) : null}
              <p className="text-sm text-stone-700">{review.comment}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
