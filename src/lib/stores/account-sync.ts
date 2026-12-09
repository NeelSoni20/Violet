"use client";

import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

const inFlightUserSync = new Map<string, Promise<void>>();

export function syncAccountStoresForUser(userId: string): Promise<void> {
  const existingPromise = inFlightUserSync.get(userId);
  if (existingPromise) {
    return existingPromise;
  }

  const run = (async () => {
    const cartState = useCartStore.getState();
    const wishlistState = useWishlistStore.getState();

    const isFreshCartLogin = cartState.syncedUserId !== userId;
    const isFreshWishlistLogin = wishlistState.syncedUserId !== userId;

    try {
      if (isFreshCartLogin) {
        const res = await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cartState.items.map((item) => ({
              productId: item.productId,
              variant: item.variant ?? "",
              quantity: item.quantity,
            })),
          }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json?.data?.items) {
            cartState.setItems(json.data.items);
          }
          cartState.setSyncedUserId(userId);
        }
      } else {
        const res = await fetch("/api/cart");
        if (res.ok) {
          const json = await res.json();
          if (json?.data?.items) {
            cartState.setItems(json.data.items);
          }
        }
      }

      if (isFreshWishlistLogin) {
        const wRes = await fetch("/api/wishlist", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productIds: wishlistState.productIds }),
        });
        if (wRes.ok) {
          const wJson = await wRes.json();
          if (Array.isArray(wJson?.data)) {
            wishlistState.setProductIds(wJson.data);
          }
          wishlistState.setSyncedUserId(userId);
        }
      } else {
        const wRes = await fetch("/api/wishlist");
        if (wRes.ok) {
          const wJson = await wRes.json();
          if (Array.isArray(wJson?.data)) {
            wishlistState.setProductIds(wJson.data);
          }
        }
      }
    } finally {
      inFlightUserSync.delete(userId);
    }
  })();

  inFlightUserSync.set(userId, run);
  return run;
}
