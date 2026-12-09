import { Suspense } from "react";
import { ProductFilters } from "@/components/store/ProductFilters";
import { Spinner } from "@/components/ui/Spinner";
import { getCachedProductFilterOptions } from "@/lib/services/product.service";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const options = await getCachedProductFilterOptions();

  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <aside className="h-fit w-full shrink-0 rounded-xl border border-stone-200 bg-white p-5 shadow-xs md:w-64">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
          Catalog Filters
        </h2>
        <Suspense fallback={<Spinner label="Loading filters..." />}>
          <ProductFilters options={options} />
        </Suspense>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
