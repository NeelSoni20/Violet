import { NextRequest, NextResponse } from "next/server";
import { requireUserApi } from "@/lib/auth-helpers";
import { revalidateProductReviews } from "@/lib/revalidation";
import {
  createReview,
  getReviewsByProductId,
  ReviewError,
} from "@/lib/services/review.service";
import { createReviewSchema } from "@/lib/validations/review.schema";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const reviews = await getReviewsByProductId(id);
    return NextResponse.json({ success: true, data: reviews });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to fetch reviews",
      },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest, context: RouteContext) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = createReviewSchema.safeParse(body);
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

    const review = await createReview(
      id,
      authResult.user.id,
      authResult.user.name ?? authResult.user.email ?? "Customer",
      parsed.data,
    );

    revalidateProductReviews(review.productId, review.productSlug);

    return NextResponse.json(
      { success: true, data: review },
      { status: 201 },
    );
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
        message: err instanceof Error ? err.message : "Failed to submit review",
      },
      { status: 500 },
    );
  }
}
