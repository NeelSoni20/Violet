"use client";

import { OrderTransitionActions } from "@/components/orders/OrderTransitionActions";
import {
  getAllowedTransitionsForRole,
  getOrderStatusLabel,
  isTerminalOrderStatus,
} from "@/lib/order-status";
import type { OrderStatus } from "@/types/order";

export function OrderStatusSelect({
  orderId,
  currentStatus,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string;
}) {
  const allowed = getAllowedTransitionsForRole(
    currentStatus,
    "ADMIN",
    deliveredAt,
  );

  if (allowed.length === 0) {
    if (currentStatus === "DELIVERED") {
      return (
        <p className="text-sm text-stone-600">
          Order is delivered. Only the customer can request a return within 7
          days of delivery.
        </p>
      );
    }

    return (
      <p className="text-sm text-stone-500">
        {isTerminalOrderStatus(currentStatus)
          ? `Status is terminal (${getOrderStatusLabel(currentStatus)}).`
          : `No admin actions available for ${getOrderStatusLabel(currentStatus)}.`}
      </p>
    );
  }

  return (
    <OrderTransitionActions
      orderId={orderId}
      currentStatus={currentStatus}
      actorRole="ADMIN"
      deliveredAt={deliveredAt}
    />
  );
}
