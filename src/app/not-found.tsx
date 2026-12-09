import Link from "next/link";

export default function RootNotFound() {
  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-xl border border-stone-200 bg-white p-8 text-center shadow-xs">
      <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">
        404
      </p>
      <h1 className="text-2xl font-bold text-stone-900">Page Not Found</h1>
      <p className="text-sm text-stone-600">
        The page you requested does not exist or may have moved.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link
          href="/"
          className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800"
        >
          Go Home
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
