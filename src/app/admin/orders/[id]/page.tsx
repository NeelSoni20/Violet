import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { Card } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/lib/date-ranges";
import { getOrderById } from "@/lib/services/order.service";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="text-sm text-orange-700 hover:underline"
          >
            ← Back to Orders
          </Link>
          <h2 className="mt-1 text-xl font-bold text-stone-900">
            {order.orderNumber}
          </h2>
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

      <Card className="space-y-3">
        <h3 className="text-base font-semibold text-stone-900">
          Update Order Status
        </h3>
        <OrderStatusSelect
          orderId={id}
          currentStatus={order.status}
          deliveredAt={order.deliveredAt}
        />
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="space-y-3 lg:col-span-2">
          <h3 className="text-base font-semibold text-stone-900">Line Items</h3>
          <div className="divide-y divide-stone-100">
            {order.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div>
                  <p className="font-medium text-stone-900">{item.name}</p>
                  <p className="text-xs text-stone-500">
                    {item.variant ? `Variant: ${item.variant} • ` : ""}
                    {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="font-medium text-stone-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 border-t border-stone-200 pt-3 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping Fee</span>
              <span>
                {order.shippingCost === 0
                  ? "Free"
                  : formatCurrency(order.shippingCost)}
              </span>
            </div>
            {order.tax > 0 ? (
              <div className="flex justify-between text-stone-600">
                <span>Tax</span>
                <span>{formatCurrency(order.tax)}</span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-stone-200 pt-2 font-bold text-stone-900">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-2 text-sm">
            <h3 className="text-base font-semibold text-stone-900">
              Customer & Shipping
            </h3>
            <div className="border-b border-stone-100 pb-2">
              <p className="font-medium text-stone-900">
                {order.customerName || order.shippingAddress.fullName}
              </p>
              {order.customerEmail ? (
                <p className="text-xs text-stone-500">{order.customerEmail}</p>
              ) : null}
            </div>
            <div className="space-y-0.5 pt-1 text-stone-700">
              <p className="font-medium text-stone-900">
                {order.shippingAddress.fullName}
              </p>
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
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-base font-semibold text-stone-900">Timeline</h3>
            <OrderTimeline history={order.statusHistory} />
          </Card>
        </div>
      </div>
    </div>
  );
}
