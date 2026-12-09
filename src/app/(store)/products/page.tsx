import { Suspense } from "react";
import { CatalogView } from "@/components/store/CatalogView";
import { ProductCatalogClient } from "@/components/store/ProductCatalogClient";
import { getCachedActiveProducts } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function ProductsPage() {
  const { items } = await getCachedActiveProducts();
  const pageSize = 4;

  const initialFallback = (
    <CatalogView
      products={items.slice(0, pageSize)}
      total={items.length}
      currentPage={1}
      pageSize={pageSize}
    />
  );

  return (
    <Suspense fallback={initialFallback}>
      <ProductCatalogClient initialProducts={items} pageSize={pageSize} />
    </Suspense>
  );
}
