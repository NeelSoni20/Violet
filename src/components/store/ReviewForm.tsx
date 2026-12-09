"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createReviewAction,
  updateReviewAction,
} from "@/actions/review.actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import type { ReviewType } from "@/types/review";

export function ReviewForm({
  productId,
  existingReview,
  onSuccess,
  onCancel,
}: {
  productId: string;
  existingReview?: ReviewType | null;
  onSuccess?: (review: ReviewType) => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const isEditing = Boolean(existingReview?._id);

  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [title, setTitle] = useState(existingReview?.title ?? "");
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccessMessage("");

    try {
      const res =
        isEditing && existingReview?._id
          ? await updateReviewAction(existingReview._id, {
              rating,
              title,
              comment,
            })
          : await createReviewAction(productId, {
              rating,
              title,
              comment,
            });

      if (!res.success) {
        const fieldError = res.errors
          ? Object.values(res.errors).flat().find(Boolean)
          : undefined;
        setError(fieldError || res.message || "Unable to submit review");
        return;
      }

      if (!isEditing) {
        setTitle("");
        setComment("");
        setRating(5);
      }

      setSuccessMessage(
        isEditing ? "Review updated." : "Review submitted successfully.",
      );
      if (res.data) {
        onSuccess?.(res.data as ReviewType);
      }
      router.refresh();
    } catch {
      setError("Failed to submit review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-stone-900">
            {isEditing ? "Edit Your Review" : "Write a Verified Review"}
          </h3>
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs font-medium text-stone-500 hover:text-stone-800 cursor-pointer"
            >
              Cancel
            </button>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`rating-${existingReview?._id ?? "new"}`}
            className="text-sm font-medium text-stone-800"
          >
            Rating
          </label>
          <select
            id={`rating-${existingReview?._id ?? "new"}`}
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-36 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          >
            {[5, 4, 3, 2, 1].map((val) => (
              <option key={val} value={val}>
                {val} Star{val > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Summary of your review"
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`comment-${existingReview?._id ?? "new"}`}
            className="text-sm font-medium text-stone-800"
          >
            Comment
          </label>
          <textarea
            id={`comment-${existingReview?._id ?? "new"}`}
            required
            minLength={5}
            maxLength={2000}
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this product (at least 5 characters)..."
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
        </div>

        {error ? (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
        {successMessage ? (
          <p className="text-sm text-orange-700" role="status">
            {successMessage}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={submitting}>
            {submitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Submit Review"}
          </Button>
          {onCancel ? (
            <Button
              type="button"
              variant="secondary"
              disabled={submitting}
              onClick={onCancel}
            >
              Cancel
            </Button>
          ) : null}
        </div>
      </form>
    </Card>
  );
}
