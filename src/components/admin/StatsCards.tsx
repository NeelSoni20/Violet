import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/date-ranges";
import type { AdminStats } from "@/lib/services/admin.service";

export function StatsCards({ stats }: { stats: AdminStats }) {
  const revenueCards = [
    {
      label: "Today's Revenue",
      value: formatCurrency(stats.revenue.today),
      hint: "COD delivered today",
    },
    {
      label: "Yesterday's Revenue",
      value: formatCurrency(stats.revenue.yesterday),
      hint: "Previous calendar day",
    },
    {
      label: "This Week",
      value: formatCurrency(stats.revenue.thisWeek),
      hint: "Monday 00:00 to now",
    },
    {
      label: "Last Week",
      value: formatCurrency(stats.revenue.lastWeek),
      hint: "Previous Monday–Sunday",
    },
  ];

  const orderCards = [
    {
      label: "Total Orders",
      value: stats.orderCounts.total,
      href: "/admin/orders?status=ALL",
      accent: "text-stone-900",
    },
    {
      label: "Pending",
      value: stats.orderCounts.pending,
      href: "/admin/orders?status=PENDING",
      accent: "text-amber-700",
    },
    {
      label: "In Progress",
      value: stats.orderCounts.inProgress,
      href: "/admin/orders?status=CONFIRMED",
      accent: "text-blue-700",
      sub: "Confirmed & Shipped",
    },
    {
      label: "Delivered",
      value: stats.orderCounts.delivered,
      href: "/admin/orders?status=DELIVERED",
      accent: "text-emerald-700",
    },
    {
      label: "Cancelled / Rejected",
      value: stats.orderCounts.cancelledRejected,
      href: "/admin/orders?status=CANCELLED",
      accent: "text-red-700",
    },
    {
      label: "Return Requests",
      value: stats.orderCounts.returnRequested,
      href: "/admin/orders?status=RETURN_REQUESTED",
      accent: "text-orange-700",
      sub: "Waiting for action",
    },
  ];

  const catalogCards = [
    {
      label: "Active Products",
      value: String(stats.totals.products),
      href: "/admin/products",
    },
    {
      label: "Total Customers",
      value: String(stats.totals.users),
      href: "/admin/users",
    },
    {
      label: "This Month Revenue",
      value: formatCurrency(stats.revenue.thisMonth),
      href: "/admin",
    },
    {
      label: "All-Time Net Revenue",
      value: formatCurrency(stats.revenue.total),
      href: "/admin",
    },
  ];

  return (
    <div className="space-y-6">
      <section className="space-y-2.5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
          Revenue Ledger
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {revenueCards.map((card) => (
            <Card key={card.label}>
              <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                {card.label}
              </p>
              <p className="mt-1 text-2xl font-bold text-stone-900">
                {card.value}
              </p>
              <p className="mt-0.5 text-xs text-stone-500">{card.hint}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
          Orders Overview
        </h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {orderCards.map((card) => (
            <Link key={card.label} href={card.href}>
              <Card className="h-full transition-colors hover:border-orange-400">
                <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                  {card.label}
                </p>
                <p className={`mt-1 text-2xl font-bold ${card.accent}`}>
                  {card.value}
                </p>
                {card.sub ? (
                  <p className="mt-0.5 text-[11px] text-stone-500">
                    {card.sub}
                  </p>
                ) : null}
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
          Store Totals
        </h3>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {catalogCards.map((card) => (
            <Link key={card.label} href={card.href}>
              <Card className="h-full transition-colors hover:border-orange-400">
                <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                  {card.label}
                </p>
                <p className="mt-1 text-xl font-bold text-stone-900">
                  {card.value}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
