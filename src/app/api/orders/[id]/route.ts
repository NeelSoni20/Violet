import { NextRequest, NextResponse } from "next/server";
import { requireUserApi } from "@/lib/auth-helpers";
import { STOCK_RESTORING_STATUSES } from "@/lib/order-status";
import {
  revalidateOrderRoutes,
  revalidateProductCatalog,
} from "@/lib/revalidation";
import {
  getOrderById,
  OrderTransitionError,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { updateOrderStatusSchema } from "@/lib/validations/order.schema";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const { id } = await context.params;
    const order = await getOrderById(id);
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 },
      );
    }

    if (
      order.userId !== authResult.user.id &&
      authResult.user.role !== "ADMIN"
    ) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 },
      );
    }

    return NextResponse.json({ success: true, data: order });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to fetch order",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateOrderStatusSchema.safeParse(body);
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

    const updated = await transitionOrderStatus({
      orderId: id,
      nextStatus: parsed.data.status,
      actorId: authResult.user.id,
      actorName: authResult.user.name ?? authResult.user.email ?? undefined,
      actorRole: authResult.user.role,
      reason: parsed.data.reason ?? parsed.data.note,
    });

    revalidateOrderRoutes(id);
    if (STOCK_RESTORING_STATUSES.includes(parsed.data.status)) {
      revalidateProductCatalog();
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    if (err instanceof OrderTransitionError) {
      return NextResponse.json(
        { success: false, message: err.message },
        { status: err.statusCode },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          err instanceof Error ? err.message : "Failed to update order status",
      },
      { status: 400 },
    );
  }
}
