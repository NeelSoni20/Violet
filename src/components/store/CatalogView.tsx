import Link from "next/link";
import { ProductGrid } from "@/components/store/ProductGrid";
import type { ProductType } from "@/types/product";

function buildPageHref(rawParams: string, page: number): string {
  const next = new URLSearchParams(rawParams);
  if (page > 1) {
    next.set("page", String(page));
  } else {
    next.delete("page");
  }
  const qs = next.toString();
  return qs ? `/products?${qs}` : "/products";
}

export function CatalogView({
  products,
  total,
  currentPage,
  pageSize,
  rawParams = "",
}: {
  products: ProductType[];
  total: number;
  currentPage: number;
  pageSize: number;
  rawParams?: string;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * pageSize;
  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Products</h1>
          <p className="text-xs text-stone-500">
            Page {safePage} of {totalPages}
          </p>
        </div>
        <span className="text-sm text-stone-500">{total} item(s)</span>
      </div>

      <ProductGrid products={products} />

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-4">
          <p className="text-xs text-stone-500">
            Showing{" "}
            <span className="font-medium text-stone-800">{start + 1}</span>–
            <span className="font-medium text-stone-800">
              {Math.min(total, start + pageSize)}
            </span>{" "}
            of <span className="font-medium text-stone-800">{total}</span>{" "}
            products
          </p>

          <nav
            aria-label="Products pagination"
            className="flex items-center gap-1.5"
          >
            {safePage > 1 ? (
              <Link
                href={buildPageHref(rawParams, safePage - 1)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
              >
                Previous
              </Link>
            ) : (
              <span className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-400">
                Previous
              </span>
            )}

            {pages.map((pageNum) => {
              const active = pageNum === safePage;
              return (
                <Link
                  key={pageNum}
                  href={buildPageHref(rawParams, pageNum)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-orange-700 bg-orange-700 text-white"
                      : "border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {pageNum}
                </Link>
              );
            })}

            {safePage < totalPages ? (
              <Link
                href={buildPageHref(rawParams, safePage + 1)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
              >
                Next
              </Link>
            ) : (
              <span className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-400">
                Next
              </span>
            )}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
