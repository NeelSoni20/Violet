"use client";

import { logoutAction } from "@/actions/auth.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export function SignOutButton({
  className = "",
  label = "Sign Out",
}: {
  className?: string;
  label?: string;
}) {
  const clearCart = useCartStore((state) => state.clearCart);
  const setCartSyncedUserId = useCartStore((state) => state.setSyncedUserId);
  const clearWishlist = useWishlistStore((state) => state.clear);
  const setWishlistSyncedUserId = useWishlistStore(
    (state) => state.setSyncedUserId,
  );

  async function handleSignOut() {
    clearCart();
    setCartSyncedUserId(null);
    clearWishlist();
    setWishlistSyncedUserId(null);
    await logoutAction();
  }

  return (
    <form action={handleSignOut}>
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}
