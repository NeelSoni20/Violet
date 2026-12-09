"use server";

import { requireUser } from "@/lib/auth-helpers";
import { revalidateProductReviews } from "@/lib/revalidation";
import {
  createReview,
  deleteReview,
  ReviewError,
  updateReview,
} from "@/lib/services/review.service";
import {
  createReviewSchema,
  updateReviewSchema,
  type CreateReviewInput,
  type UpdateReviewInput,
} from "@/lib/validations/review.schema";
import type { ActionResult } from "./auth.actions";

function extractReviewPayload(input: FormData | Record<string, unknown>) {
  if (input instanceof FormData) {
    return {
      rating: input.get("rating"),
      title: input.get("title") ?? "",
      comment: input.get("comment"),
    };
  }
  return input;
}

export async function createReviewAction(
  productId: string,
  payload: FormData | CreateReviewInput,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = createReviewSchema.safeParse(extractReviewPayload(payload));

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid review submission",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const review = await createReview(
      productId,
      user.id,
      user.name ?? user.email ?? "Customer",
      parsed.data,
    );

    revalidateProductReviews(review.productId, review.productSlug);
    return { success: true, message: "Review submitted", data: review };
  } catch (err) {
    if (err instanceof ReviewError) {
      return { success: false, message: err.message };
    }
    return {
      success: false,
      message: err instanceof Error ? err.message : "Failed to submit review",
    };
  }
}

export async function updateReviewAction(
  reviewId: string,
  payload: FormData | UpdateReviewInput,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = updateReviewSchema.safeParse(extractReviewPayload(payload));

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid review update",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateReview(reviewId, user.id, parsed.data);
    revalidateProductReviews(updated.productId, updated.productSlug);
    return { success: true, message: "Review updated", data: updated };
  } catch (err) {
    if (err instanceof ReviewError) {
      return { success: false, message: err.message };
    }
    return {
      success: false,
      message: err instanceof Error ? err.message : "Failed to update review",
    };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  fallbackProductId?: string,
): Promise<ActionResult> {
  const user = await requireUser();

  try {
    const result = await deleteReview(reviewId, {
      userId: user.id,
      role: user.role === "ADMIN" ? "ADMIN" : "USER",
    });

    if (!result.deleted) {
      return { success: false, message: "Review not found" };
    }

    const targetProductId = result.productId || fallbackProductId;
    if (targetProductId) {
      revalidateProductReviews(targetProductId, result.productSlug);
    }

    return { success: true, message: "Review deleted" };
  } catch (err) {
    if (err instanceof ReviewError) {
      return { success: false, message: err.message };
    }
    return {
      success: false,
      message: err instanceof Error ? err.message : "Failed to delete review",
    };
  }
}
