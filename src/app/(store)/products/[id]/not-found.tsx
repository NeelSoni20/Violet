import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="space-y-4 rounded-xl border border-stone-200 bg-white p-8 text-center shadow-xs">
      <h2 className="text-xl font-semibold text-stone-900">
        Product Not Found
      </h2>
      <p className="text-sm text-stone-600">
        The product you are looking for does not exist or may have been removed.
      </p>
      <Link
        href="/products"
        className="inline-block rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800"
      >
        Back to Products
      </Link>
    </div>
  );
}
