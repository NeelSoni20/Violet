import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AsyncProductReviews } from "@/components/store/AsyncProductReviews";
import { ProductImageGallery } from "@/components/store/ProductImageGallery";
import { ProductPurchaseActions } from "@/components/store/ProductPurchaseActions";
import { RelatedProducts } from "@/components/store/RelatedProducts";
import { Spinner } from "@/components/ui/Spinner";
import { formatCurrency } from "@/lib/date-ranges";
import {
  getCachedProductById,
  getProducts,
} from "@/lib/services/product.service";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { items } = await getProducts({ isActive: true, limit: 12 });
    return items.map((product) => ({
      id: product._id || String(product.id ?? product.slug),
    }));
  } catch {
    return [];
  }
}

function resolveVariants(category: string, variants?: string[]): string[] {
  if (variants && variants.length > 0) return variants;
  if (category === "clothing") return ["S", "M", "L", "XL"];
  return ["Standard"];
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getCachedProductById(id);

  if (!product || !product.isActive) {
    notFound();
  }

  const productId = product._id || String(product.id ?? id);
  const variants = resolveVariants(product.category, product.variants);
  const galleryImages =
    product.images && product.images.length > 0
      ? product.images
      : [product.image || "/globe.svg"];

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <ProductImageGallery name={product.name} images={galleryImages} />

        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
              {product.category}
              {product.subcategory ? ` / ${product.subcategory}` : ""}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900">
              {product.name}
            </h1>
            {product.brand ? (
              <p className="mt-1 text-sm text-stone-500">
                Brand: {product.brand}
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-2xl font-bold text-stone-900">
              {formatCurrency(product.price)}
            </span>
            <span className="text-sm font-medium text-amber-600">
              ★ {product.rating.toFixed(1)}{" "}
              <span className="text-stone-500">
                ({product.reviewCount} reviews)
              </span>
            </span>
          </div>

          <p className="text-sm leading-relaxed text-stone-700">
            {product.description || "No description available."}
          </p>

          <p className="text-sm text-stone-600">
            Availability:{" "}
            <span className="font-medium text-stone-900">
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
          </p>

          <ProductPurchaseActions
            productId={productId}
            name={product.name}
            slug={product.slug}
            price={product.price}
            image={product.image}
            stock={product.stock}
            category={product.category}
            variants={variants}
          >
            <div className="space-y-1 rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-stone-600">
              <p className="font-medium text-stone-800">
                Free standard shipping on orders over $100
              </p>
              <p>7-day return guarantee • Cash on Delivery available</p>
            </div>
          </ProductPurchaseActions>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <Spinner label="Loading customer reviews..." />
          </div>
        }
      >
        <AsyncProductReviews productId={productId} />
      </Suspense>

      <Suspense
        fallback={
          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <Spinner label="Loading related products..." />
          </div>
        }
      >
        <RelatedProducts category={product.category} excludeId={productId} />
      </Suspense>
    </div>
  );
}
