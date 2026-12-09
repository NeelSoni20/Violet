import Link from "next/link";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/date-ranges";
import type { ProductType } from "@/types/product";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product }: { product: ProductType }) {
  const productId = product._id || String(product.id ?? product.slug);

  return (
    <Card className="group flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-lg">
      <div>
        <Link href={`/products/${productId}`} className="block">
          <div className="relative mb-3.5 aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#ede5d9] bg-[#fbf8f3]">
            <img
              src={product.image || "/globe.svg"}
              alt={product.name}
              className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-[#e4dacc] bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[#141210] shadow-xs">
              <span className="text-amber-500">★</span>
              {product.rating.toFixed(1)}
            </span>
          </div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-orange-700">
            {product.category}
          </p>
          <h3 className="mt-1 font-semibold text-[#141210] transition-colors group-hover:text-orange-700">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 line-clamp-2 text-sm text-[#5c554c]">
          {product.description}
        </p>
      </div>

      <div className="space-y-3 border-t border-[#f0e9df] pt-3">
        <div className="flex items-center justify-between">
          <span className="font-display text-lg font-bold text-[#141210]">
            {formatCurrency(product.price)}
          </span>
          <span className="text-xs text-[#5c554c]">
            {product.reviewCount} review{product.reviewCount === 1 ? "" : "s"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <AddToCartButton
            product={{
              productId,
              name: product.name,
              slug: product.slug,
              price: product.price,
              image: product.image,
              stock: product.stock,
              variant: product.variants?.[0],
            }}
            className="flex-1"
          />
          <WishlistButton productId={productId} />
        </div>
      </div>
    </Card>
  );
}
