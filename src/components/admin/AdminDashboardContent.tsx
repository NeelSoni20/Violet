import Link from "next/link";
import { StatsCards } from "@/components/admin/StatsCards";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/lib/date-ranges";
import { getAdminStats } from "@/lib/services/admin.service";

export async function AdminDashboardContent() {
  const stats = await getAdminStats("30d");
  const maxDailyRevenue = Math.max(
    1,
    ...stats.revenue.dailyLast7Days.map((d) => Math.max(0, d.revenue)),
  );

  return (
    <div className="space-y-8">
      <StatsCards stats={stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-stone-900">
              Revenue — Last 7 Days
            </h2>
            <span className="text-xs text-stone-500">Net SALE - REFUND</span>
          </div>
          <div className="flex h-40 items-end gap-2 pt-2">
            {stats.revenue.dailyLast7Days.map((point) => {
              const clamped = Math.max(0, point.revenue);
              const pct = Math.max(
                4,
                Math.round((clamped / maxDailyRevenue) * 100),
              );
              return (
                <div
                  key={point.date}
                  className="flex flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[10px] font-medium text-stone-600">
                    {point.revenue !== 0 ? formatCurrency(point.revenue) : "$0"}
                  </span>
                  <div className="flex h-24 w-full items-end rounded bg-stone-100 px-1">
                    <div
                      className={`w-full rounded-t ${
                        point.revenue < 0 ? "bg-rose-400" : "bg-orange-600"
                      }`}
                      style={{ height: `${point.revenue === 0 ? 4 : pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-stone-500">
                    {point.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-stone-900">
              Low-Stock Products (≤ 5)
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-orange-700 hover:underline"
            >
              Manage products →
            </Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-stone-500">
              All active products have healthy stock levels.
            </p>
          ) : (
            <div className="divide-y divide-stone-100">
              {stats.lowStockProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between gap-3 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-stone-900">
                      {product.name}
                    </p>
                    <p className="text-xs capitalize text-stone-500">
                      {product.category} • {formatCurrency(product.price)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <Badge
                      className={
                        product.stock === 0
                          ? "border-red-200 bg-red-50 text-red-700"
                          : "border-amber-200 bg-amber-50 text-amber-800"
                      }
                    >
                      {product.stock === 0
                        ? "Out of stock"
                        : `${product.stock} left`}
                    </Badge>
                    <Link
                      href={`/admin/products/${product._id}/edit`}
                      className="text-xs font-medium text-orange-700 hover:underline"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {stats.topProducts.length > 0 ? (
        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-stone-900">
            Top-Selling Products
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {stats.topProducts.map((item) => (
              <div
                key={item.productId}
                className="rounded-lg border border-stone-200 bg-stone-50/70 p-3 text-sm"
              >
                <p className="truncate font-medium text-stone-900">
                  {item.name}
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  {item.unitsSold} unit{item.unitsSold === 1 ? "" : "s"} sold
                </p>
                <p className="mt-0.5 text-xs font-semibold text-orange-700">
                  {formatCurrency(item.revenue)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-stone-900">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="text-sm font-medium text-orange-700 hover:underline"
          >
            View all orders →
          </Link>
        </div>

        <Card className="overflow-x-auto p-0">
          {stats.recentOrders.length === 0 ? (
            <p className="p-6 text-center text-sm text-stone-500">
              No recent orders found.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {stats.recentOrders.map((order) => (
                  <tr key={order._id ?? order.orderNumber} className="hover:bg-stone-50">
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="text-orange-700 hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-stone-900">
                        {order.customerName || order.shippingAddress.fullName}
                      </p>
                      {order.customerEmail ? (
                        <p className="text-xs text-stone-500">
                          {order.customerEmail}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-stone-600">
                      {order.createdAt ? formatDate(order.createdAt) : "Recent"}
                    </td>
                    <td className="px-4 py-3 text-stone-600">
                      {order.items.reduce((sum, i) => sum + i.quantity, 0)} (
                      {order.items.length})
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-stone-900">
                      {formatCurrency(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </section>
    </div>
  );
}
