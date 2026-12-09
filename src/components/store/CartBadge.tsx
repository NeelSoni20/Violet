"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useCartStore } from "@/lib/stores/cart.store";

const emptySubscribe = () => () => { };

export function CartBadge({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const hasHydrated = useCartStore((state) => state._hasHydrated);
  const items = useCartStore((state) => state.items);
  const cartCount =
    mounted && hasHydrated
      ? items.reduce((sum, item) => sum + item.quantity, 0)
      : 0;

  const active = pathname === "/cart" || pathname.startsWith("/cart/");

  if (compact) {
    return (
      <Link
        href="/cart"
        className="rounded-xl border border-[#d9cfc1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#141210]"
      >
        Cart ({cartCount})
      </Link>
    );
  }

  return (
    <Link
      href="/cart"
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-medium transition-colors ${active
        ? "border-orange-600 bg-orange-50 text-orange-800"
        : "border-[#d9cfc1] bg-white text-[#141210] hover:bg-[#fbf8f3]"
        }`}
    >
      <span>Cart</span>
      <span className="rounded-full bg-orange-600 px-1.5 py-0.5 text-xs font-semibold text-white">
        {cartCount}
      </span>
    </Link>
  );
}
