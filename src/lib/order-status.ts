import type { OrderStatus } from "@/types/order";

export const RETURN_WINDOW_DAYS = 7;
export const RETURN_WINDOW_MS = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export type OrderTransitionRule = {
  to: OrderStatus;
  roles: Array<"USER" | "ADMIN">;
  requiresReason: boolean;
  requiresReturnWindow?: boolean;
  actionLabel: string;
  variant: "primary" | "danger" | "secondary";
};

export const ORDER_STATUS_TRANSITIONS: Record<
  OrderStatus,
  OrderTransitionRule[]
> = {
  PENDING: [
    {
      to: "CONFIRMED",
      roles: ["ADMIN"],
      requiresReason: false,
      actionLabel: "Confirm Order",
      variant: "primary",
    },
    {
      to: "REJECTED",
      roles: ["ADMIN"],
      requiresReason: true,
      actionLabel: "Reject Order",
      variant: "danger",
    },
    {
      to: "CANCELLED",
      roles: ["USER", "ADMIN"],
      requiresReason: true,
      actionLabel: "Cancel Order",
      variant: "danger",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      roles: ["ADMIN"],
      requiresReason: false,
      actionLabel: "Mark Shipped",
      variant: "primary",
    },
    {
      to: "REJECTED",
      roles: ["ADMIN"],
      requiresReason: true,
      actionLabel: "Reject Order",
      variant: "danger",
    },
    {
      to: "CANCELLED",
      roles: ["USER", "ADMIN"],
      requiresReason: true,
      actionLabel: "Cancel Order",
      variant: "danger",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      roles: ["ADMIN"],
      requiresReason: false,
      actionLabel: "Mark Delivered",
      variant: "primary",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      roles: ["USER"],
      requiresReason: true,
      requiresReturnWindow: true,
      actionLabel: "Request Return",
      variant: "secondary",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      roles: ["ADMIN"],
      requiresReason: true,
      actionLabel: "Approve Return",
      variant: "primary",
    },
    {
      to: "RETURN_REJECTED",
      roles: ["ADMIN"],
      requiresReason: true,
      actionLabel: "Reject Return",
      variant: "danger",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const STOCK_RESTORING_STATUSES: ReadonlyArray<OrderStatus> = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; badgeClass: string }
> = {
  PENDING: {
    label: "Pending",
    description: "Order placed, waiting for admin confirmation",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  CONFIRMED: {
    label: "Confirmed",
    description: "Admin accepted the order",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  SHIPPED: {
    label: "Shipped",
    description: "Order handed to the courier",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
  },
  DELIVERED: {
    label: "Delivered",
    description: "Order delivered to the customer",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  CANCELLED: {
    label: "Cancelled",
    description: "Cancelled before shipping",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
  },
  REJECTED: {
    label: "Rejected",
    description: "Rejected by admin",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    description: "Customer requested a return after delivery",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
  },
  RETURNED: {
    label: "Returned",
    description: "Admin approved the return; item received back",
    badgeClass: "bg-slate-200 text-slate-800 border-slate-300",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    description: "Admin rejected the return request",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
  },
};

export function getReturnWindowDeadline(
  deliveredAt?: string | Date | null,
): Date | null {
  if (!deliveredAt) return null;
  const date = deliveredAt instanceof Date ? deliveredAt : new Date(deliveredAt);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(date.getTime() + RETURN_WINDOW_MS);
}

export function isWithinReturnWindow(
  deliveredAt?: string | Date | null,
  now: Date = new Date(),
): boolean {
  const deadline = getReturnWindowDeadline(deliveredAt);
  if (!deadline) return false;
  return now.getTime() <= deadline.getTime();
}

export function getAllowedTransitionsForRole(
  currentStatus: OrderStatus,
  role: "USER" | "ADMIN",
  deliveredAt?: string | Date | null,
  now: Date = new Date(),
): OrderTransitionRule[] {
  const rules = ORDER_STATUS_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.roles.includes(role)) return false;
    if (rule.requiresReturnWindow && !isWithinReturnWindow(deliveredAt, now)) {
      return false;
    }
    return true;
  });
}

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus,
  role?: "USER" | "ADMIN",
  deliveredAt?: string | Date | null,
): boolean {
  const rules = ORDER_STATUS_TRANSITIONS[from] ?? [];
  const match = rules.find((r) => r.to === to);
  if (!match) return false;
  if (role && !match.roles.includes(role)) return false;
  if (match.requiresReturnWindow && !isWithinReturnWindow(deliveredAt)) {
    return false;
  }
  return true;
}

export function getAllowedNextStatuses(
  current: OrderStatus,
  role?: "USER" | "ADMIN",
  deliveredAt?: string | Date | null,
): OrderStatus[] {
  const rules = ORDER_STATUS_TRANSITIONS[current] ?? [];
  return rules
    .filter((rule) => {
      if (role && !rule.roles.includes(role)) return false;
      if (rule.requiresReturnWindow && !isWithinReturnWindow(deliveredAt)) {
        return false;
      }
      return true;
    })
    .map((rule) => rule.to);
}

export function requiresReasonForStatus(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): boolean {
  const rule = (ORDER_STATUS_TRANSITIONS[currentStatus] ?? []).find(
    (r) => r.to === nextStatus,
  );
  if (rule) return rule.requiresReason;
  return (
    nextStatus === "CANCELLED" ||
    nextStatus === "REJECTED" ||
    nextStatus === "RETURN_REQUESTED" ||
    nextStatus === "RETURNED" ||
    nextStatus === "RETURN_REJECTED"
  );
}

export function validateOrderTransition(params: {
  currentStatus: OrderStatus;
  nextStatus: OrderStatus;
  actorRole: "USER" | "ADMIN";
  reason?: string;
  deliveredAt?: string | Date | null;
  now?: Date;
}):
  | { valid: true; rule: OrderTransitionRule }
  | { valid: false; statusCode: 400 | 403 | 409; message: string } {
  const {
    currentStatus,
    nextStatus,
    actorRole,
    reason,
    deliveredAt,
    now = new Date(),
  } = params;

  if (currentStatus === nextStatus) {
    return {
      valid: false,
      statusCode: 409,
      message: `Order is already ${getOrderStatusLabel(currentStatus)}.`,
    };
  }

  const rule = (ORDER_STATUS_TRANSITIONS[currentStatus] ?? []).find(
    (r) => r.to === nextStatus,
  );

  if (!rule) {
    return {
      valid: false,
      statusCode: 409,
      message: `Transition from ${currentStatus} to ${nextStatus} is not allowed.`,
    };
  }

  if (!rule.roles.includes(actorRole)) {
    return {
      valid: false,
      statusCode: 403,
      message: `${actorRole} role is not permitted to change order from ${currentStatus} to ${nextStatus}.`,
    };
  }

  if (rule.requiresReturnWindow && !isWithinReturnWindow(deliveredAt, now)) {
    return {
      valid: false,
      statusCode: 409,
      message: `Return window (${RETURN_WINDOW_DAYS} days after delivery) has expired.`,
    };
  }

  if (rule.requiresReason && (!reason || reason.trim().length < 3)) {
    return {
      valid: false,
      statusCode: 400,
      message: `A reason (at least 3 characters) is required for ${getOrderStatusLabel(nextStatus)}.`,
    };
  }

  return { valid: true, rule };
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return (ORDER_STATUS_TRANSITIONS[status] ?? []).length === 0;
}

export function getOrderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_META[status]?.label ?? status;
}

export function getOrderStatusBadgeClass(status: OrderStatus): string {
  return (
    ORDER_STATUS_META[status]?.badgeClass ??
    "bg-gray-100 text-gray-800 border-gray-200"
  );
}
