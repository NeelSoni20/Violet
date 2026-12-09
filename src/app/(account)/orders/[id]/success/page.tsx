import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Card } from "@/components/ui/Card";
import { requireUser } from "@/lib/auth-helpers";
import { formatCurrency } from "@/lib/date-ranges";
import { getOrderById } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/orders/${id}/success`);
  const order = await getOrderById(id);

  if (!order || (order.userId !== user.id && user.role !== "ADMIN")) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
              Order Confirmed
            </p>
            <h1 className="mt-1 text-2xl font-bold text-stone-900">
              {order.orderNumber}
            </h1>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500">
            Items Ordered
          </h2>
          <div className="divide-y divide-stone-100 text-sm">
            {order.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between py-2"
              >
                <div>
                  <p className="font-medium text-stone-900">{item.name}</p>
                  <p className="text-xs text-stone-500">
                    {item.variant ? `${item.variant} • ` : ""}Qty:{" "}
                    {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="font-semibold text-stone-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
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
          <div className="flex justify-between text-base font-bold text-stone-900">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>

        <div className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm">
          <p className="font-semibold text-stone-900">Shipping Address</p>
          <p className="mt-1">{order.shippingAddress.fullName}</p>
          <p>{order.shippingAddress.addressLine}</p>
          <p>
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
          </p>
          <p className="text-stone-600">Phone: {order.shippingAddress.phone}</p>
          <p className="mt-1 text-xs text-stone-500">
            Payment Method: Cash on Delivery
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href={`/orders/${id}`}
            className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800 transition-colors"
          >
            View Order
          </Link>
          <Link
            href="/products"
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </Card>
    </div>
  );
}
