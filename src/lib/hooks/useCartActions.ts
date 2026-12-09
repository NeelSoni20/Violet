"use client";

import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import type { CartItemType } from "@/types/cart";

export function useCartActions() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const storeAdd = useCartStore((state) => state.addItem);
  const storeIncrease = useCartStore((state) => state.increaseQuantity);
  const storeDecrease = useCartStore((state) => state.decreaseQuantity);
  const storeRemove = useCartStore((state) => state.removeItem);
  const storeClear = useCartStore((state) => state.clearCart);
  const setItems = useCartStore((state) => state.setItems);

  async function addItem(item: Omit<CartItemType, "quantity">, quantity = 1) {
    storeAdd(item, quantity);
    if (!isAuthenticated) return;

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: item.productId,
          variant: item.variant ?? "",
          quantity,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.items) setItems(json.data.items);
      }
    } catch {
      // Keep local optimistic state if offline
    }
  }

  async function increaseQuantity(productId: string, variant?: string) {
    storeIncrease(productId, variant);
    if (!isAuthenticated) return;

    const updated = useCartStore
      .getState()
      .items.find(
        (entry) =>
          entry.productId === productId &&
          (entry.variant ?? "") === (variant ?? ""),
      );
    if (!updated) return;

    try {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          variant: variant ?? "",
          quantity: updated.quantity,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.items) setItems(json.data.items);
      }
    } catch {
      // Keep local optimistic state
    }
  }

  async function decreaseQuantity(productId: string, variant?: string) {
    storeDecrease(productId, variant);
    if (!isAuthenticated) return;

    const updated = useCartStore
      .getState()
      .items.find(
        (entry) =>
          entry.productId === productId &&
          (entry.variant ?? "") === (variant ?? ""),
      );
    if (!updated) return;

    try {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          variant: variant ?? "",
          quantity: updated.quantity,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.items) setItems(json.data.items);
      }
    } catch {
      // Keep local optimistic state
    }
  }

  async function removeItem(productId: string, variant?: string) {
    storeRemove(productId, variant);
    if (!isAuthenticated) return;

    try {
      const qs = new URLSearchParams({
        productId,
        variant: variant ?? "",
      });
      const res = await fetch(`/api/cart?${qs.toString()}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.items) setItems(json.data.items);
      }
    } catch {
      // Keep local optimistic state
    }
  }

  async function clearCart() {
    storeClear();
    if (!isAuthenticated) return;

    try {
      const res = await fetch("/api/cart", { method: "DELETE" });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.items) setItems(json.data.items);
      }
    } catch {
      // Keep local optimistic state
    }
  }

  return {
    addItem,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  };
}
