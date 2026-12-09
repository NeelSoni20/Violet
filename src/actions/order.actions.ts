"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser, requireUser } from "@/lib/auth-helpers";
import { hasValidMongoUri } from "@/lib/mongodb";
import { STOCK_RESTORING_STATUSES } from "@/lib/order-status";
import {
  revalidateOrderRoutes,
  revalidateProductCatalog,
} from "@/lib/revalidation";
import {
  createOrder,
  OrderTransitionError,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import {
  createOrderSchema,
  updateOrderStatusSchema,
} from "@/lib/validations/order.schema";
import type { OrderStatus, OrderType } from "@/types/order";
import type { ActionResult } from "./auth.actions";

export async function createOrderAction(
  payload: unknown,
): Promise<ActionResult<{ orderId: string; orderNumber: string }>> {
  const user = await requireUser("/checkout");

  if (!hasValidMongoUri()) {
    return {
      success: false,
      message:
        "Database is not configured. Configure MONGODB_URI or DB_URL to place orders.",
    };
  }

  const parsed = createOrderSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your shipping details",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const order = await createOrder(
      user.id,
      parsed.data,
      user.name ?? user.email ?? undefined,
    );
    revalidatePath("/cart");
    revalidateOrderRoutes(order._id);
    revalidateProductCatalog();

    return {
      success: true,
      message: "Order placed successfully",
      data: {
        orderId: order._id ?? "",
        orderNumber: order.orderNumber,
      },
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error ? err.message : "Could not place your order",
    };
  }
}

export async function transitionOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  reason?: string,
): Promise<ActionResult<OrderType> & { statusCode?: number }> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      success: false,
      statusCode: 401,
      message: "Authentication required",
    };
  }

  const parsed = updateOrderStatusSchema.safeParse({
    status: nextStatus,
    reason,
  });
  if (!parsed.success) {
    return {
      success: false,
      statusCode: 400,
      message: "Invalid order status update",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const order = await transitionOrderStatus({
      orderId,
      nextStatus: parsed.data.status,
      actorId: user.id,
      actorName: user.name ?? user.email ?? undefined,
      actorRole: user.role,
      reason: parsed.data.reason ?? parsed.data.note,
    });

    revalidateOrderRoutes(orderId);
    if (STOCK_RESTORING_STATUSES.includes(parsed.data.status)) {
      revalidateProductCatalog();
    }

    return { success: true, data: order };
  } catch (err) {
    if (err instanceof OrderTransitionError) {
      return {
        success: false,
        statusCode: err.statusCode,
        message: err.message,
      };
    }
    return {
      success: false,
      statusCode: 400,
      message:
        err instanceof Error ? err.message : "Failed to update order status",
    };
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus,
  reason?: string,
): Promise<ActionResult<OrderType> & { statusCode?: number }> {
  return transitionOrderStatusAction(orderId, status, reason);
}

export async function cancelOrderAction(
  orderId: string,
  reason: string,
): Promise<ActionResult<OrderType> & { statusCode?: number }> {
  return transitionOrderStatusAction(orderId, "CANCELLED", reason);
}
