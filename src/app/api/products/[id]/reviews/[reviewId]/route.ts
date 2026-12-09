import { NextRequest, NextResponse } from "next/server";
import { requireUserApi } from "@/lib/auth-helpers";
import { revalidateProductReviews } from "@/lib/revalidation";
import {
  deleteReview,
  ReviewError,
  updateReview,
} from "@/lib/services/review.service";
import { updateReviewSchema } from "@/lib/validations/review.schema";

type RouteContext = {
  params: Promise<{ id: string; reviewId: string }>;
};

export async function PATCH(req: NextRequest, context: RouteContext) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const { reviewId } = await context.params;
    const body = await req.json();
    const parsed = updateReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const updated = await updateReview(reviewId, authResult.user.id, parsed.data);
    revalidateProductReviews(updated.productId, updated.productSlug);

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    if (err instanceof ReviewError) {
      return NextResponse.json(
        { success: false, message: err.message },
        { status: err.statusCode },
      );
    }
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to update review",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const { id, reviewId } = await context.params;
    const result = await deleteReview(reviewId, {
      userId: authResult.user.id,
      role: authResult.user.role === "ADMIN" ? "ADMIN" : "USER",
    });

    if (!result.deleted) {
      return NextResponse.json(
        { success: false, message: "Review not found" },
        { status: 404 },
      );
    }

    revalidateProductReviews(result.productId || id, result.productSlug);
    return NextResponse.json({ success: true, message: "Review deleted" });
  } catch (err) {
    if (err instanceof ReviewError) {
      return NextResponse.json(
        { success: false, message: err.message },
        { status: err.statusCode },
      );
    }
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to delete review",
      },
      { status: 500 },
    );
  }
}
