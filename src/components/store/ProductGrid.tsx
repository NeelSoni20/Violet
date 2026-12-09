import type { ProductType } from "@/types/product";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products }: { products: ProductType[] }) {
  if (products.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
        No products found matching your criteria.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard
          key={product._id || product.slug || product.name}
          product={product}
        />
      ))}
    </div>
  );
}
