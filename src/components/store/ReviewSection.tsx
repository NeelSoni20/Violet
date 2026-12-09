"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import { deleteReviewAction } from "@/actions/review.actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatDate } from "@/lib/date-ranges";
import type { ReviewType } from "@/types/review";
import { CollapsiblePanel } from "./CollapsiblePanel";
import { ReviewForm } from "./ReviewForm";

type EligibilityPayload = {
  userId: string;
  productId: string;
  hasDeliveredPurchase: boolean;
  canReview: boolean;
  existingReview: ReviewType | null;
};

export function ReviewSection({
  productId,
  initialReviews,
}: {
  productId: string;
  initialReviews: ReviewType[];
}) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const currentUserId = session?.user?.id ?? null;

  const [createdReviews, setCreatedReviews] = useState<ReviewType[]>([]);
  const [updatedReviews, setUpdatedReviews] = useState<
    Record<string, ReviewType>
  >({});
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [eligibilityPayload, setEligibilityPayload] =
    useState<EligibilityPayload | null>(null);

  useEffect(() => {
    if (status !== "authenticated" || !currentUserId) {
      return;
    }

    let cancelled = false;

    fetch(`/api/products/${productId}/reviews/eligibility`, {
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        setEligibilityPayload({
          userId: currentUserId,
          productId,
          hasDeliveredPurchase: Boolean(
            json?.success && json.data?.hasDeliveredPurchase,
          ),
          canReview: Boolean(json?.success && json.data?.canReview),
          existingReview: json?.success
            ? (json.data?.existingReview ?? null)
            : null,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setEligibilityPayload({
            userId: currentUserId,
            productId,
            hasDeliveredPurchase: false,
            canReview: false,
            existingReview: null,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [productId, status, currentUserId, initialReviews]);

  const reviews = useMemo(() => {
    const initialIds = new Set(initialReviews.map((r) => r._id).filter(Boolean));
    const uniqueCreated = createdReviews.filter(
      (r) => !r._id || !initialIds.has(r._id),
    );
    return [...uniqueCreated, ...initialReviews]
      .filter((r) => !r._id || !deletedIds.includes(r._id))
      .map((r) => (r._id && updatedReviews[r._id] ? updatedReviews[r._id] : r));
  }, [initialReviews, createdReviews, deletedIds, updatedReviews]);

  const eligibilityMatched =
    status === "authenticated" &&
    currentUserId !== null &&
    eligibilityPayload?.userId === currentUserId &&
    eligibilityPayload?.productId === productId
      ? eligibilityPayload
      : null;

  const eligibilityLoading =
    status === "loading" ||
    (status === "authenticated" && eligibilityMatched === null);

  const hasDeliveredPurchase = eligibilityMatched?.hasDeliveredPurchase ?? false;
  const userExistingReview =
    eligibilityMatched?.existingReview &&
    !deletedIds.includes(eligibilityMatched.existingReview._id ?? "")
      ? updatedReviews[eligibilityMatched.existingReview._id ?? ""] ??
        eligibilityMatched.existingReview
      : createdReviews.find((r) => r.userId === currentUserId) ?? null;

  const canReview = hasDeliveredPurchase && !userExistingReview;

  const reviewCount = reviews.length;
  const averageRating =
    reviewCount > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : 0;

  async function handleDelete(reviewId: string) {
    setDeletingId(reviewId);
    setActionError("");
    try {
      const res = await deleteReviewAction(reviewId, productId);
      if (!res.success) {
        setActionError(res.message || "Failed to delete review.");
        return;
      }
      setDeletedIds((prev) =>
        prev.includes(reviewId) ? prev : [...prev, reviewId],
      );
      setCreatedReviews((prev) => prev.filter((r) => r._id !== reviewId));
      setConfirmDeleteId(null);
      setEditingReviewId(null);
      if (eligibilityPayload) {
        setEligibilityPayload({
          ...eligibilityPayload,
          canReview: eligibilityPayload.hasDeliveredPurchase,
          existingReview: null,
        });
      }
      router.refresh();
    } catch {
      setActionError("Failed to delete review.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-stone-900">
            Customer Reviews ({reviewCount})
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            {reviewCount > 0 ? (
              <>
                <span className="font-semibold text-amber-600">
                  ★ {averageRating.toFixed(1)}
                </span>{" "}
                out of 5 ({reviewCount} review{reviewCount === 1 ? "" : "s"}) •
                Newest first
              </>
            ) : (
              "No reviews yet"
            )}
          </p>
        </div>
      </div>

      {status === "unauthenticated" ? (
        <Card className="bg-stone-50 text-sm text-stone-600">
          <Link
            href={`/login?callbackUrl=/products/${productId}`}
            className="font-medium text-orange-700 hover:underline"
          >
            Sign in
          </Link>{" "}
          with an account that has received this product to write a verified
          review.
        </Card>
      ) : eligibilityLoading ? (
        <Card className="bg-stone-50 text-sm text-stone-500">
          Checking review eligibility...
        </Card>
      ) : canReview ? (
        <ReviewForm
          productId={productId}
          onSuccess={(created) => {
            setCreatedReviews((prev) => [created, ...prev]);
            if (currentUserId) {
              setEligibilityPayload({
                userId: currentUserId,
                productId,
                hasDeliveredPurchase: true,
                canReview: false,
                existingReview: created,
              });
            }
          }}
        />
      ) : userExistingReview ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 bg-stone-50 text-sm text-stone-700">
          <span>
            You have already reviewed this product. You can edit or delete your
            review below.
          </span>
          {userExistingReview._id &&
          editingReviewId !== userExistingReview._id ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                setEditingReviewId(userExistingReview._id ?? null)
              }
            >
              Edit My Review
            </Button>
          ) : null}
        </Card>
      ) : (
        <Card className="bg-stone-50 text-sm text-stone-600">
          Only customers with a delivered order containing this product can
          write a review.
        </Card>
      )}

      {actionError ? (
        <p className="text-sm text-red-600" role="alert">
          {actionError}
        </p>
      ) : null}

      <CollapsiblePanel title={`Reviews (${reviewCount})`} defaultOpen>
        <div className="space-y-3">
          {reviewCount === 0 ? (
            <p className="text-sm text-stone-500">No reviews yet.</p>
          ) : (
            reviews.map((review) => {
              const reviewId = review._id ?? "";
              const isOwner = Boolean(
                currentUserId && review.userId === currentUserId,
              );
              const isEditingThis = Boolean(
                reviewId && editingReviewId === reviewId,
              );

              if (isEditingThis) {
                return (
                  <ReviewForm
                    key={reviewId}
                    productId={productId}
                    existingReview={review}
                    onCancel={() => setEditingReviewId(null)}
                    onSuccess={(updated) => {
                      if (updated._id) {
                        setUpdatedReviews((prev) => ({
                          ...prev,
                          [updated._id!]: updated,
                        }));
                      }
                      setEditingReviewId(null);
                      if (currentUserId) {
                        setEligibilityPayload({
                          userId: currentUserId,
                          productId,
                          hasDeliveredPurchase: true,
                          canReview: false,
                          existingReview: updated,
                        });
                      }
                    }}
                  />
                );
              }

              return (
                <Card
                  key={review._id ?? `${review.userId}-${review.createdAt}`}
                  className="bg-stone-50/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-stone-900">
                        {review.userName}
                      </span>
                      {review.verifiedPurchase !== false ? (
                        <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
                          Verified Purchase
                        </Badge>
                      ) : null}
                    </div>
                    <span className="text-xs text-stone-500">
                      {review.createdAt ? formatDate(review.createdAt) : ""}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-amber-600">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </p>
                  {review.title ? (
                    <p className="mt-1 font-medium text-stone-800">
                      {review.title}
                    </p>
                  ) : null}
                  <p className="mt-1 text-sm text-stone-600">
                    {review.comment}
                  </p>

                  {isOwner && reviewId ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-2">
                      <Button
                        type="button"
                        variant="secondary"
                        className="px-3 py-1 text-xs"
                        onClick={() => {
                          setEditingReviewId(reviewId);
                          setConfirmDeleteId(null);
                        }}
                      >
                        Edit
                      </Button>

                      {confirmDeleteId === reviewId ? (
                        <>
                          <Button
                            type="button"
                            variant="danger"
                            className="px-3 py-1 text-xs"
                            disabled={deletingId === reviewId}
                            onClick={() => handleDelete(reviewId)}
                          >
                            {deletingId === reviewId
                              ? "Deleting..."
                              : "Confirm Delete"}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            className="px-3 py-1 text-xs"
                            disabled={deletingId === reviewId}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          className="px-3 py-1 text-xs text-red-600 hover:bg-red-50"
                          onClick={() => setConfirmDeleteId(reviewId)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  ) : null}
                </Card>
              );
            })
          )}
        </div>
      </CollapsiblePanel>
    </section>
  );
}
