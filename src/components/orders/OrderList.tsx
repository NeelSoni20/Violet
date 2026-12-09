import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/lib/date-ranges";
import type { OrderType } from "@/types/order";
import { OrderStatusBadge } from "./OrderStatusBadge";

export function OrderList({
  orders,
  basePath = "/orders",
}: {
  orders: OrderType[];
  basePath?: string;
}) {
  if (orders.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-gray-500">
        No orders found.
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <Card
          key={order._id ?? order.orderNumber}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <Link
              href={`${basePath}/${order._id}`}
              className="font-semibold text-stone-900 hover:text-orange-700"
            >
              {order.orderNumber}
            </Link>
            <p className="text-xs text-gray-500">
              {order.createdAt ? formatDate(order.createdAt) : "Recent"} •{" "}
              {order.items.length} item(s)
            </p>
          </div>
          <div className="flex items-center gap-4">
            <OrderStatusBadge status={order.status} />
            <span className="font-semibold text-gray-900">
              {formatCurrency(order.total)}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}
