import { ProductGrid } from "@/components/store/ProductGrid";
import { getCachedActiveProducts } from "@/lib/services/product.service";

export async function RelatedProducts({
  category,
  excludeId,
}: {
  category: string;
  excludeId: string;
}) {
  const { items } = await getCachedActiveProducts();

  const related = items
    .filter((item) => {
      const id = item._id || String(item.id ?? item.slug);
      return (
        item.category.toLowerCase() === category.toLowerCase() &&
        id !== excludeId
      );
    })
    .slice(0, 3);

  if (related.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-stone-900">Related Products</h2>
      <ProductGrid products={related} />
    </section>
  );
}
