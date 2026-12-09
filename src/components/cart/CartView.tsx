"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { formatCurrency } from "@/lib/date-ranges";
import { useCartActions } from "@/lib/hooks/useCartActions";
import { useCartStore } from "@/lib/stores/cart.store";
import { CartSummary } from "./CartSummary";

const emptySubscribe = () => () => {};

export function CartView() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const hasHydrated = useCartStore((state) => state._hasHydrated);
  const items = useCartStore((state) => state.items);
  const { increaseQuantity, decreaseQuantity, removeItem, clearCart } =
    useCartActions();

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (!mounted || !hasHydrated) {
    return (
      <Card className="p-8">
        <Spinner label="Loading cart..." />
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-stone-600">Your cart is currently empty.</p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800"
        >
          Browse Products
        </Link>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        {items.map((item) => {
          const maxStock = item.stock ?? 99;
          return (
            <Card
              key={`${item.productId}-${item.variant ?? "default"}`}
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-white">
                  <img
                    src={item.image || "/globe.svg"}
                    alt={item.name}
                    className="h-full w-full object-contain p-1"
                  />
                </div>
                <div>
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-medium text-stone-900 hover:text-orange-700"
                  >
                    {item.name}
                  </Link>
                  {item.variant ? (
                    <p className="text-xs text-stone-500">
                      Variant: {item.variant}
                    </p>
                  ) : null}
                  <p className="text-sm text-stone-500">
                    {formatCurrency(item.price)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-lg border border-stone-300 bg-white">
                  <button
                    type="button"
                    disabled={item.quantity <= 1}
                    onClick={() =>
                      void decreaseQuantity(item.productId, item.variant)
                    }
                    aria-label="Decrease quantity"
                    className="px-2.5 py-1 text-sm hover:bg-stone-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    -
                  </button>
                  <span className="px-3 text-sm font-medium">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={item.quantity >= maxStock}
                    onClick={() =>
                      void increaseQuantity(item.productId, item.variant)
                    }
                    aria-label="Increase quantity"
                    className="px-2.5 py-1 text-sm hover:bg-stone-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>

                <span className="w-24 text-right font-semibold text-stone-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => void removeItem(item.productId, item.variant)}
                >
                  Remove
                </Button>
              </div>
            </Card>
          );
        })}

        <div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void clearCart()}
          >
            Clear Cart
          </Button>
        </div>
      </div>

      <div>
        <CartSummary subtotal={subtotal} />
      </div>
    </div>
  );
}
