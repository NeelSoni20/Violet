import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { UserOrderActions } from "@/components/orders/UserOrderActions";
import { Card } from "@/components/ui/Card";
import { requireUser } from "@/lib/auth-helpers";
import { formatCurrency, formatDate } from "@/lib/date-ranges";
import { getOrderById } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}`);
  const order = await getOrderById(id);

  if (!order || (order.userId !== user.id && user.role !== "ADMIN")) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/orders" className="text-sm text-orange-700 hover:underline">
            ← Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">
            Order {order.orderNumber}
          </h1>
          <div className="mt-1 flex flex-wrap gap-x-4 text-xs text-stone-500">
            {order.createdAt ? (
              <span>Placed {formatDate(order.createdAt)}</span>
            ) : null}
            {order.deliveredAt ? (
              <span>Delivered {formatDate(order.deliveredAt)}</span>
            ) : null}
          </div>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {order.userId === user.id ? (
        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-stone-900">
            Order Actions
          </h2>
          <UserOrderActions
            orderId={id}
            currentStatus={order.status}
            deliveredAt={order.deliveredAt}
          />
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="space-y-4 lg:col-span-2">
          <h2 className="text-lg font-semibold text-stone-900">Items</h2>
          <div className="divide-y divide-stone-200">
            {order.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-stone-900">{item.name}</p>
                  <p className="text-stone-500">
                    {item.variant ? `Variant: ${item.variant} • ` : ""}Qty:{" "}
                    {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="font-semibold text-stone-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1 border-t border-stone-200 pt-3 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping Fee</span>
              <span>
                {order.shippingCost === 0
                  ? "Free"
                  : formatCurrency(order.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between font-bold text-stone-900">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-2 text-sm">
            <h2 className="text-base font-semibold text-stone-900">
              Shipping Address
            </h2>
            <p className="font-medium">{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.addressLine}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="text-stone-500">
              Phone: {order.shippingAddress.phone}
            </p>
            <p className="pt-1 text-xs text-stone-500">
              Payment: Cash on Delivery
            </p>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-stone-900">
              Status History
            </h2>
            <OrderTimeline history={order.statusHistory} />
          </Card>
        </div>
      </div>
    </div>
  );
}
