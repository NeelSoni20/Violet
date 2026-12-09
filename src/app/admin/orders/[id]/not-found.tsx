import Link from "next/link";

export default function AdminOrderNotFound() {
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <h2 className="text-xl font-semibold text-slate-900">Order Not Found</h2>
      <p className="text-sm text-slate-600">
        The requested order ID could not be found.
      </p>
      <Link
        href="/admin/orders"
        className="inline-block rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
      >
        Back to Orders
      </Link>
    </div>
  );
}
