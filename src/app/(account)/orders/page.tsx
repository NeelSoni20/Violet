import Link from "next/link";
import { OrderList } from "@/components/orders/OrderList";
import { requireUser } from "@/lib/auth-helpers";
import { hasValidMongoUri } from "@/lib/mongodb";
import { getOrdersByUserId } from "@/lib/services/order.service";
import type { OrderStatus } from "@/types/order";

export const dynamic = "force-dynamic";

type FilterKey = "all" | "active" | "delivered" | "cancelled" | "returns";

const FILTER_TABS: Array<{
  key: FilterKey;
  label: string;
  statuses?: OrderStatus[];
}> = [
  { key: "all", label: "All" },
  {
    key: "active",
    label: "Active",
    statuses: ["PENDING", "CONFIRMED", "SHIPPED"],
  },
  {
    key: "delivered",
    label: "Delivered",
    statuses: ["DELIVERED"],
  },
  {
    key: "cancelled",
    label: "Cancelled",
    statuses: ["CANCELLED", "REJECTED"],
  },
  {
    key: "returns",
    label: "Returns",
    statuses: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
  },
];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await requireUser("/orders");
  const { status: rawFilter } = await searchParams;
  const activeTab =
    FILTER_TABS.find((t) => t.key === (rawFilter ?? "all").toLowerCase()) ??
    FILTER_TABS[0];

  const allOrders = hasValidMongoUri() ? await getOrdersByUserId(user.id) : [];
  const filteredOrders = activeTab.statuses
    ? allOrders.filter((o) => activeTab.statuses!.includes(o.status))
    : allOrders;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-stone-900">Your Orders</h1>
        <span className="text-sm text-stone-500">
          {filteredOrders.length} order{filteredOrders.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {FILTER_TABS.map((tab) => {
          const count = tab.statuses
            ? allOrders.filter((o) => tab.statuses!.includes(o.status)).length
            : allOrders.length;
          const isCurrent = tab.key === activeTab.key;
          const href = tab.key === "all" ? "/orders" : `/orders?status=${tab.key}`;

          return (
            <Link
              key={tab.key}
              href={href}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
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

      <OrderList orders={filteredOrders} basePath="/orders" />
    </div>
  );
}
