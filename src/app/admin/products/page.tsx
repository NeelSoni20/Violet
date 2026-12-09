import Link from "next/link";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/date-ranges";
import {
  getProductFilterOptions,
  getProducts,
} from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    page?: string;
  }>;
}) {
  const { search: rawSearch, category: rawCategory, page: rawPage } =
    await searchParams;

  const search = (rawSearch ?? "").trim();
  const category = (rawCategory ?? "").trim().toLowerCase();
  const limit = 10;
  const requestedPage = Math.max(1, Number(rawPage) || 1);

  const [{ items, total }, filterOptions] = await Promise.all([
    getProducts({
      search: search || undefined,
      category: category && category !== "all" ? category : undefined,
      limit,
      skip: (requestedPage - 1) * limit,
      sort: "newest",
    }),
    getProductFilterOptions(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(requestedPage, totalPages);

  function buildUrl(next: {
    search?: string;
    category?: string;
    page?: number;
  }) {
    const params = new URLSearchParams();
    const resolvedSearch = next.search !== undefined ? next.search : search;
    const resolvedCategory =
      next.category !== undefined ? next.category : category;
    if (resolvedSearch) params.set("search", resolvedSearch);
    if (resolvedCategory && resolvedCategory !== "all") {
      params.set("category", resolvedCategory);
    }
    if (next.page && next.page > 1) params.set("page", String(next.page));
    const qs = params.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Products</h2>
          <p className="text-sm text-stone-500">
            {total} product{total === 1 ? "" : "s"} in catalog
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800"
        >
          + Add Product
        </Link>
      </div>

      <form
        action="/admin/products"
        method="GET"
        className="flex flex-wrap items-center gap-3"
      >
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search by product name or brand..."
          className="w-64 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
        />
        <select
          name="category"
          defaultValue={category || "all"}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
        >
          <option value="all">All Categories</option>
          {filterOptions.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800 cursor-pointer"
        >
          Filter
        </button>
        {search || category ? (
          <Link
            href="/admin/products"
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-700 hover:bg-stone-100"
          >
            Reset
          </Link>
        ) : null}
      </form>

      <Card className="overflow-x-auto p-0">
        {items.length === 0 ? (
          <p className="p-6 text-center text-sm text-stone-500">
            No products matched your filter.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {items.map((product) => {
                const id = product._id || String(product.id ?? product.slug);
                return (
                  <tr key={id} className="hover:bg-stone-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image || "/globe.svg"}
                          alt={product.name}
                          className="h-10 w-10 shrink-0 rounded border border-stone-200 bg-white object-contain p-0.5"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${id}/edit`}
                            className="font-medium text-stone-900 hover:text-orange-700 hover:underline"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs text-stone-500">
                            {product.brand || "Unbranded"}
                            {product.variants && product.variants.length > 0
                              ? ` • ${product.variants.length} variants`
                              : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-stone-600">
                      {product.category}
                      {product.subcategory ? ` / ${product.subcategory}` : ""}
                    </td>
                    <td className="px-4 py-3 font-medium text-stone-900">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          product.stock <= 5
                            ? "font-semibold text-amber-700"
                            : "text-stone-700"
                        }
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-stone-600">
                      <span className="text-amber-600">★</span>{" "}
                      {product.rating.toFixed(1)}{" "}
                      <span className="text-xs text-stone-400">
                        ({product.reviewCount})
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          product.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-stone-300 bg-stone-100 text-stone-600"
                        }
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/products/${id}/edit`}
                          className="rounded px-2.5 py-1 text-xs font-medium text-orange-700 hover:bg-orange-50"
                        >
                          Edit
                        </Link>
                        {product._id ? (
                          <DeleteProductButton
                            productId={product._id}
                            productName={product.name}
                          />
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between text-sm">
          <span className="text-stone-500">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-2">
            {currentPage > 1 ? (
              <Link
                href={buildUrl({ page: currentPage - 1 })}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-stone-700 hover:bg-stone-100"
              >
                Previous
              </Link>
            ) : null}
            {currentPage < totalPages ? (
              <Link
                href={buildUrl({ page: currentPage + 1 })}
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
