"use client";

import { useSession } from "next-auth/react";
import { useSyncExternalStore } from "react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

const emptySubscribe = () => () => {};

export function WishlistButton({
  productId,
  showLabel = false,
}: {
  productId: string;
  showLabel?: boolean;
}) {
  const { status } = useSession();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const hasHydrated = useWishlistStore((state) => state._hasHydrated);
  const add = useWishlistStore((state) => state.add);
  const remove = useWishlistStore((state) => state.remove);
  const storeWishlisted = useWishlistStore((state) =>
    state.isWishlisted(productId),
  );
  const isWishlisted = mounted && hasHydrated && storeWishlisted;

  async function handleToggle() {
    if (storeWishlisted) {
      remove(productId);
    } else {
      add(productId);
    }

    if (status === "authenticated") {
      try {
        const nextIds = useWishlistStore.getState().productIds;
        await fetch("/api/wishlist", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productIds: nextIds }),
        });
      } catch {
        // Keep local optimistic wishlist state
      }
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleToggle()}
      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={isWishlisted}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors cursor-pointer ${
        isWishlisted
          ? "border-rose-300 bg-rose-50 text-rose-600"
          : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
      }`}
    >
      <span>{isWishlisted ? "♥" : "♡"}</span>
      {showLabel ? (
        <span className="text-xs font-medium">
          {isWishlisted ? "Saved" : "Save"}
        </span>
      ) : null}
    </button>
  );
}
