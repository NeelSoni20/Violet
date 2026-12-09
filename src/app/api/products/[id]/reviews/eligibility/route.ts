import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getUserReviewEligibility } from "@/lib/services/review.service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({
        success: true,
        data: {
          authenticated: false,
          hasDeliveredPurchase: false,
          canReview: false,
          existingReview: null,
        },
      });
    }

    const { id } = await context.params;
    const eligibility = await getUserReviewEligibility(user.id, id);

    return NextResponse.json({
      success: true,
      data: {
        authenticated: true,
        ...eligibility,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message:
          err instanceof Error
            ? err.message
            : "Failed to check review eligibility",
      },
      { status: 500 },
    );
  }
}
