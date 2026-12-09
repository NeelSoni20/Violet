import Link from "next/link";
import { ProductGrid } from "@/components/store/ProductGrid";
import {
  getCachedActiveProducts,
  getCachedCategories,
} from "@/lib/services/product.service";

export const revalidate = 60;

export default async function HomePage() {
  const [{ items }, categories] = await Promise.all([
    getCachedActiveProducts(),
    getCachedCategories(),
  ]);

  const featuredProducts = items.filter((p) => p.isFeatured).slice(0, 6);
  const newArrivals = [...items]
    .sort(
      (a, b) =>
        new Date(b.createdAt ?? 0).getTime() -
        new Date(a.createdAt ?? 0).getTime(),
    )
    .slice(0, 6);

  const storeName =
    process.env.NEXT_PUBLIC_STORE_NAME || process.env.STORE_NAME || "Violet";

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl bg-[#141210] p-8 text-[#f5f0e8] shadow-xl sm:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-600/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-orange-300">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
              {storeName} Atelier Collection
            </div>

            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Objects crafted for{" "}
              <span className="text-orange-400">modern ritual</span> at{" "}
              {storeName}.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-stone-300 sm:text-base">
              Discover precision wireless acoustics, tactile mechanical boards,
              warm architectural lighting, and everyday carries curated for clarity
              and craft.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/products"
                className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/40 transition-all hover:from-orange-500 hover:to-amber-500"
              >
                Explore Collection
              </Link>
              <Link
                href="/categories"
                className="rounded-xl border border-stone-600 bg-white/5 px-6 py-3 text-sm font-semibold text-stone-100 transition-colors hover:border-orange-400/60 hover:bg-white/10"
              >
                Browse Departments
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="rounded-2xl border border-stone-800 bg-white/5 p-5 backdrop-blur-xs">
              <p className="text-xs uppercase tracking-wider text-orange-300">
                Fulfillment
              </p>
              <p className="font-display mt-2 text-2xl font-bold text-white">
                Cash on Delivery
              </p>
              <p className="mt-1 text-xs text-stone-400">
                Inspect on arrival before paying
              </p>
            </div>

            <div className="rounded-2xl border border-stone-800 bg-white/5 p-5 backdrop-blur-xs">
              <p className="text-xs uppercase tracking-wider text-amber-300">
                Assurance
              </p>
              <p className="font-display mt-2 text-2xl font-bold text-white">
                7-Day Returns
              </p>
              <p className="mt-1 text-xs text-stone-400">
                Straightforward post-delivery review
              </p>
            </div>

            <div className="col-span-2 flex items-center justify-between rounded-2xl border border-orange-500/25 bg-gradient-to-r from-orange-950/60 to-stone-900/90 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-300">
                  Live Catalog
                </p>
                <p className="mt-0.5 text-sm font-medium text-stone-200">
                  {items.length} active curated essentials ready to ship
                </p>
              </div>
              <Link
                href="/products?sort=rating"
                className="shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600 transition-colors"
              >
                Top Rated →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 ? (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
                Departments
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#141210] sm:text-3xl">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/categories"
              className="text-sm font-semibold text-orange-700 hover:text-orange-800 hover:underline"
            >
              All categories →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((entry, idx) => (
              <Link
                key={entry.category}
                href={`/categories/${entry.category}`}
                className="group flex items-center justify-between rounded-2xl border border-[#e4dacc] bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-orange-500 hover:shadow-md"
              >
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-orange-600">
                    0{idx + 1}
                  </span>
                  <p className="mt-0.5 text-base font-semibold capitalize text-[#141210] group-hover:text-orange-700">
                    {entry.category}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5c554c]">
                    {entry.count} product{entry.count === 1 ? "" : "s"}
                  </p>
                </div>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f0e8] text-xs font-bold text-[#141210] transition-colors group-hover:bg-orange-600 group-hover:text-white">
                  →
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
              Editor&apos;s Pick
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#141210] sm:text-3xl">
              Featured Products
            </h2>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-orange-700 hover:text-orange-800 hover:underline"
          >
            View all →
          </Link>
        </div>
        <ProductGrid products={featuredProducts} />
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
              Fresh Drops
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#141210] sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-sm font-semibold text-orange-700 hover:text-orange-800 hover:underline"
          >
            See newest →
          </Link>
        </div>
        <ProductGrid products={newArrivals} />
      </section>
    </div>
  );
}
