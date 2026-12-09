"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { formatCurrency } from "@/lib/date-ranges";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { ProductType } from "@/types/product";

const emptySubscribe = () => () => {};

export function WishlistView({ products }: { products: ProductType[] }) {
  const { status } = useSession();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const hasHydrated = useWishlistStore((state) => state._hasHydrated);
  const productIds = useWishlistStore((state) => state.productIds);
  const remove = useWishlistStore((state) => state.remove);

  if (!mounted || !hasHydrated) {
    return (
      <Card className="p-8">
        <Spinner label="Loading wishlist..." />
      </Card>
    );
  }

  const savedProducts = products.filter((product) => {
    const id = product._id || String(product.id ?? product.slug);
    return productIds.includes(id) || productIds.includes(String(product.id));
  });

  async function handleRemove(id: string) {
    remove(id);
    if (status === "authenticated") {
      try {
        await fetch("/api/wishlist", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productIds: useWishlistStore.getState().productIds,
          }),
        });
      } catch {
        // Ignore transient sync error
      }
    }
  }

  if (savedProducts.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-stone-500">
        Your wishlist is empty.{" "}
        <Link href="/products" className="text-orange-700 hover:underline">
          Explore products
        </Link>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {savedProducts.map((product) => {
        const id = product._id || String(product.id ?? product.slug);
        return (
          <Card key={id} className="flex flex-col justify-between space-y-3">
            <div>
              <Link href={`/products/${id}`} className="block">
                <div className="mb-3 aspect-[4/3] w-full overflow-hidden rounded-lg border border-stone-200 bg-white">
                  <img
                    src={product.image || "/globe.svg"}
                    alt={product.name}
                    className="h-full w-full object-contain p-2"
                  />
                </div>
                <p className="font-semibold text-stone-900 hover:text-orange-700">
                  {product.name}
                </p>
              </Link>
              <p className="mt-1 text-sm font-bold text-stone-900">
                {formatCurrency(product.price)}
              </p>
            </div>

            <div className="flex gap-2">
              <AddToCartButton
                product={{
                  productId: id,
                  name: product.name,
                  slug: product.slug,
                  price: product.price,
                  image: product.image,
                  stock: product.stock,
                  variant: product.variants?.[0],
                }}
                className="flex-1"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => void handleRemove(id)}
              >
                Remove
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
