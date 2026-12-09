import { formatDate } from "@/lib/date-ranges";
import {
  getOrderStatusBadgeClass,
  getOrderStatusLabel,
} from "@/lib/order-status";
import type { OrderStatusHistoryItem } from "@/types/order";

function formatActorLabel(entry: OrderStatusHistoryItem) {
  const roleLabel =
    entry.role === "ADMIN"
      ? "Admin"
      : entry.role === "USER"
        ? "Customer"
        : "System";

  if (entry.changedByName) {
    return `${entry.changedByName} (${roleLabel})`;
  }
  return roleLabel;
}

export function OrderTimeline({
  history,
}: {
  history: OrderStatusHistoryItem[];
}) {
  if (history.length === 0) {
    return <p className="text-sm text-gray-500">No status history recorded.</p>;
  }

  return (
    <ol className="space-y-4 border-l-2 border-stone-200 pl-4">
      {history.map((entry, idx) => (
        <li key={`${entry.status}-${entry.changedAt}-${idx}`} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-orange-600"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getOrderStatusBadgeClass(entry.status)}`}
            >
              {getOrderStatusLabel(entry.status)}
            </span>
            <span className="text-xs text-stone-500">
              {formatDate(entry.changedAt)}
            </span>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            By {formatActorLabel(entry)}
          </p>
          {entry.note ? (
            <p className="mt-1 rounded bg-stone-50 px-2.5 py-1.5 text-xs text-stone-700">
              Reason: {entry.note}
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
