import { ReviewSection } from "@/components/store/ReviewSection";
import { getCachedReviewsByProductId } from "@/lib/services/review.service";

export async function AsyncProductReviews({
  productId,
}: {
  productId: string;
}) {
  const reviews = await getCachedReviewsByProductId(productId);
  return <ReviewSection productId={productId} initialReviews={reviews} />;
}
