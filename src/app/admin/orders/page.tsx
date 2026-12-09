import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Card } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/lib/date-ranges";
import { getOrderStatusLabel } from "@/lib/order-status";
import { getAdminStats } from "@/lib/services/admin.service";
import { getAdminOrders } from "@/lib/services/order.service";
import { ORDER_STATUS_LIST, type OrderStatus } from "@/types/order";

export const dynamic = "force-dynamic";

type FilterValue = OrderStatus | "ALL";

const STATUS_TABS: Array<{ key: FilterValue; label: string }> = [
  { key: "ALL", label: "All" },
  ...ORDER_STATUS_LIST.map((status) => ({
    key: status as FilterValue,
    label: getOrderStatusLabel(status),
  })),
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const { status: rawStatus, search: rawSearch, page: rawPage } =
    await searchParams;

  const upperStatus = (rawStatus ?? "PENDING").toUpperCase();
  const activeStatus: FilterValue =
    upperStatus === "ALL" ||
    ORDER_STATUS_LIST.includes(upperStatus as OrderStatus)
      ? (upperStatus as FilterValue)
      : "PENDING";

  const search = (rawSearch ?? "").trim();
  const currentPage = Math.max(1, Number(rawPage) || 1);

  const [{ orders, total, page, totalPages }, stats] = await Promise.all([
    getAdminOrders({
      status: activeStatus,
      search,
      page: currentPage,
      limit: 15,
    }),
    getAdminStats("30d"),
  ]);

  function buildUrl(next: {
    status?: FilterValue;
    search?: string;
    page?: number;
  }) {
    const params = new URLSearchParams();
    const resolvedStatus = next.status ?? activeStatus;
    params.set("status", resolvedStatus);
    const resolvedSearch = next.search !== undefined ? next.search : search;
    if (resolvedSearch) params.set("search", resolvedSearch);
    if (next.page && next.page > 1) params.set("page", String(next.page));
    return `/admin/orders?${params.toString()}`;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Manage Orders</h2>
          <p className="text-sm text-stone-500">
            Showing {total} matching order{total === 1 ? "" : "s"}
          </p>
        </div>

        <form
          action="/admin/orders"
          method="GET"
          className="flex flex-wrap items-center gap-2"
        >
          <input type="hidden" name="status" value={activeStatus} />
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email..."
            className="w-64 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800 cursor-pointer"
          >
            Search
          </button>
          {search ? (
            <Link
              href={buildUrl({ search: "", page: 1 })}
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-700 hover:bg-stone-100"
            >
              Clear
            </Link>
          ) : null}
        </form>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {STATUS_TABS.map((tab) => {
          const count =
            tab.key === "ALL"
              ? stats.orderCounts.total
              : stats.orderCounts.byStatus[tab.key];
          const isCurrent = tab.key === activeStatus;

          return (
            <Link
              key={tab.key}
              href={buildUrl({ status: tab.key, page: 1 })}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                isCurrent
                  ? "bg-orange-700 text-white"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              {tab.label} ({count})
            </Link>
          );
        })}
      </div>

      <Card className="overflow-x-auto p-0">
        {orders.length === 0 ? (
          <p className="p-6 text-center text-sm text-stone-500">
            No orders found for this filter.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3">Order Number</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.map((order) => (
                <tr
                  key={order._id ?? order.orderNumber}
                  className="hover:bg-stone-50"
                >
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
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-stone-900">
                    {formatCurrency(order.total)}
                  </td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order._id}`}
                      className="text-xs font-medium text-orange-700 hover:underline"
                    >
                      Manage →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between text-sm">
          <span className="text-stone-500">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link
                href={buildUrl({ page: page - 1 })}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-stone-700 hover:bg-stone-100"
              >
                Previous
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link
                href={buildUrl({ page: page + 1 })}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-stone-700 hover:bg-stone-100"
              >
                Next
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
