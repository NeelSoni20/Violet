"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemType } from "@/types/cart";

function isSameCartEntry(
  entry: CartItemType,
  productId: string,
  variant?: string,
): boolean {
  return (
    entry.productId === productId && (entry.variant ?? "") === (variant ?? "")
  );
}

function clampQuantity(qty: number, stock?: number): number {
  const maxStock = stock !== undefined && stock > 0 ? stock : 99;
  return Math.min(maxStock, Math.max(1, Math.floor(qty)));
}

type CartState = {
  items: CartItemType[];
  syncedUserId: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setSyncedUserId: (userId: string | null) => void;
  setItems: (items: CartItemType[]) => void;
  addItem: (item: Omit<CartItemType, "quantity">, quantity?: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      syncedUserId: null,
      _hasHydrated: false,
      setHasHydrated: (value) => set({ _hasHydrated: value }),
      setSyncedUserId: (userId) => set({ syncedUserId: userId }),
      setItems: (items) =>
        set({
          items: items.map((item) => ({
            ...item,
            quantity: clampQuantity(item.quantity, item.stock),
          })),
        }),
      addItem: (item, quantity = 1) =>
        set((state) => {
          if (item.stock !== undefined && item.stock <= 0) {
            return state;
          }
          const existing = state.items.find((entry) =>
            isSameCartEntry(entry, item.productId, item.variant),
          );
          if (existing) {
            const stockLimit = item.stock ?? existing.stock;
            return {
              items: state.items.map((entry) =>
                isSameCartEntry(entry, item.productId, item.variant)
                  ? {
                      ...entry,
                      stock: stockLimit,
                      quantity: clampQuantity(
                        entry.quantity + quantity,
                        stockLimit,
                      ),
                    }
                  : entry,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                ...item,
                quantity: clampQuantity(quantity, item.stock),
              },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (entry) => !isSameCartEntry(entry, productId, variant),
          ),
        })),
      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((entry) =>
            isSameCartEntry(entry, productId, variant)
              ? {
                  ...entry,
                  quantity: clampQuantity(entry.quantity + 1, entry.stock),
                }
              : entry,
          ),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((entry) =>
            isSameCartEntry(entry, productId, variant)
              ? {
                  ...entry,
                  quantity: Math.max(1, entry.quantity - 1),
                }
              : entry,
          ),
        })),
      clearCart: () => set({ items: [] }),
      getTotalItems: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
      getSubtotal: () =>
        get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }),
    {
      name: "ecomm-cart-storage",
      partialize: (state) => ({
        items: state.items,
        syncedUserId: state.syncedUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
