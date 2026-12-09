import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="space-y-4 rounded-xl border border-stone-200 bg-white p-8 text-center shadow-xs">
      <h2 className="text-xl font-semibold text-stone-900">Order Not Found</h2>
      <p className="text-sm text-stone-600">
        We could not find that order or you do not have permission to view it.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link
          href="/orders"
          className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800"
        >
          My Orders
        </Link>
        <Link
          href="/products"
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
        >
          Browse Products
        </Link>
      </div>
    </div>
  );
}
