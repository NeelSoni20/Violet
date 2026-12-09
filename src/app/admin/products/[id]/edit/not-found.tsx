import Link from "next/link";

export default function AdminEditProductNotFound() {
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <h2 className="text-xl font-semibold text-slate-900">
        Product Not Found
      </h2>
      <p className="text-sm text-slate-600">
        Cannot edit this product because it does not exist.
      </p>
      <Link
        href="/admin/products"
        className="inline-block rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700"
      >
        Back to Products
      </Link>
    </div>
  );
}
