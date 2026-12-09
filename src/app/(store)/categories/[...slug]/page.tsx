import Link from "next/link";
import { ProductGrid } from "@/components/store/ProductGrid";
import {
  getCachedActiveProducts,
  getCategories,
} from "@/lib/services/product.service";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const categories = await getCategories();
    return categories.map((entry) => ({
      slug: [entry.category],
    }));
  } catch {
    return [];
  }
}

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const [category, subcategory] = slug;

  const { items: allActive } = await getCachedActiveProducts();
  const items = allActive.filter((item) => {
    const matchesCategory =
      category === "all" ||
      item.category.toLowerCase() === category.toLowerCase();
    const matchesSub =
      !subcategory ||
      item.subcategory.toLowerCase() === subcategory.toLowerCase();
    return matchesCategory && matchesSub;
  });

  return (
    <div className="space-y-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-sm text-stone-500"
      >
        <Link href="/categories" className="hover:text-stone-800">
          Categories
        </Link>
        {slug.map((segment, index) => {
          const href = `/categories/${slug.slice(0, index + 1).join("/")}`;
          const isLast = index === slug.length - 1;
          return (
            <span key={`${segment}-${index}`} className="flex items-center gap-2">
              <span>/</span>
              {isLast ? (
                <span className="font-medium capitalize text-stone-900">
                  {segment}
                </span>
              ) : (
                <Link href={href} className="capitalize hover:text-stone-800">
                  {segment}
                </Link>
              )}
            </span>
          );
        })}
      </nav>

      <h1 className="text-2xl font-bold capitalize text-stone-900">
        {subcategory ? `${category} - ${subcategory}` : category}
      </h1>

      <ProductGrid products={items} />
    </div>
  );
}
