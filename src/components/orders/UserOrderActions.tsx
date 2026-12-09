"use client";

import { OrderTransitionActions } from "@/components/orders/OrderTransitionActions";
import { formatDate } from "@/lib/date-ranges";
import {
  getAllowedTransitionsForRole,
  getOrderStatusLabel,
  getReturnWindowDeadline,
  isTerminalOrderStatus,
  isWithinReturnWindow,
} from "@/lib/order-status";
import type { OrderStatus } from "@/types/order";

export function UserOrderActions({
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
    "USER",
    deliveredAt,
  );
  const returnDeadline = getReturnWindowDeadline(deliveredAt);
  const canReturn =
    currentStatus === "DELIVERED" && isWithinReturnWindow(deliveredAt);

  return (
    <div className="space-y-3">
      {currentStatus === "SHIPPED" ? (
        <p className="text-sm text-stone-600">
          This order has already been shipped and can no longer be cancelled.
        </p>
      ) : null}

      {currentStatus === "DELIVERED" && !canReturn ? (
        <p className="text-sm text-stone-600">
          {returnDeadline
            ? `The 7-day return window closed on ${formatDate(returnDeadline)}.`
            : "The 7-day return window is no longer available for this order."}
        </p>
      ) : null}

      {canReturn && returnDeadline ? (
        <p className="text-xs text-stone-600">
          Eligible for return until{" "}
          <span className="font-medium text-stone-800">
            {formatDate(returnDeadline)}
          </span>
          .
        </p>
      ) : null}

      {currentStatus === "RETURN_REQUESTED" ? (
        <p className="text-sm text-amber-800">
          Your return request is under review by our team.
        </p>
      ) : null}

      {isTerminalOrderStatus(currentStatus) ? (
        <p className="text-sm text-stone-500">
          Status is {getOrderStatusLabel(currentStatus)}. No further actions are
          available.
        </p>
      ) : null}

      {allowed.length > 0 ? (
        <OrderTransitionActions
          orderId={orderId}
          currentStatus={currentStatus}
          actorRole="USER"
          deliveredAt={deliveredAt}
        />
      ) : null}
    </div>
  );
}
