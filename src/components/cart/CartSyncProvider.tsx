"use client";

import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { syncAccountStoresForUser } from "@/lib/stores/account-sync";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export function CartSyncProvider() {
  const { data: session, status } = useSession();
  const userId = session?.user?.id ?? null;

  const cartHydrated = useCartStore((state) => state._hasHydrated);
  const wishlistHydrated = useWishlistStore((state) => state._hasHydrated);
  const syncedUserId = useCartStore((state) => state.syncedUserId);
  const setCartSyncedUserId = useCartStore((state) => state.setSyncedUserId);
  const clearCart = useCartStore((state) => state.clearCart);

  const wishlistSyncedUserId = useWishlistStore((state) => state.syncedUserId);
  const setWishlistSyncedUserId = useWishlistStore(
    (state) => state.setSyncedUserId,
  );
  const clearWishlist = useWishlistStore((state) => state.clear);

  const syncingRef = useRef<string | null>(null);

  useEffect(() => {
    if (!cartHydrated || !wishlistHydrated) return;

    if (status === "unauthenticated") {
      if (syncedUserId !== null) {
        clearCart();
        setCartSyncedUserId(null);
      }
      if (wishlistSyncedUserId !== null) {
        clearWishlist();
        setWishlistSyncedUserId(null);
      }
      syncingRef.current = null;
      return;
    }

    if (status !== "authenticated" || !userId) return;
    if (syncingRef.current === userId) return;
    syncingRef.current = userId;

    void syncAccountStoresForUser(userId).catch(() => {
      // Keep local state resilient if network request fails
    });
  }, [
    status,
    userId,
    cartHydrated,
    wishlistHydrated,
    syncedUserId,
    wishlistSyncedUserId,
    setCartSyncedUserId,
    clearCart,
    setWishlistSyncedUserId,
    clearWishlist,
  ]);

  return null;
}
