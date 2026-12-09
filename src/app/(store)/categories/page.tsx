import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { getCachedCategories } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesIndexPage() {
  const categories = await getCachedCategories();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Categories</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((entry) => (
          <Card key={entry.category} className="space-y-2">
            <Link
              href={`/categories/${entry.category}`}
              className="text-lg font-semibold capitalize text-stone-900 hover:text-orange-700"
            >
              {entry.category}
            </Link>
            <p className="text-xs text-stone-500">{entry.count} product(s)</p>
            {entry.subcategories.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {entry.subcategories.map((sub) => (
                  <Link
                    key={sub}
                    href={`/categories/${entry.category}/${sub}`}
                    className="rounded bg-stone-100 px-2 py-0.5 text-xs capitalize text-stone-700 hover:bg-stone-200"
                  >
                    {sub}
                  </Link>
                ))}
              </div>
            ) : null}
          </Card>
        ))}
      </div>
    </div>
  );
}
