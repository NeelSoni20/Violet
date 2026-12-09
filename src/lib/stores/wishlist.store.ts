"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type WishlistState = {
  productIds: string[];
  syncedUserId: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setSyncedUserId: (userId: string | null) => void;
  setProductIds: (ids: string[]) => void;
  add: (productId: string) => void;
  remove: (productId: string) => void;
  toggle: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  clear: () => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      syncedUserId: null,
      _hasHydrated: false,
      setHasHydrated: (value) => set({ _hasHydrated: value }),
      setSyncedUserId: (userId) => set({ syncedUserId: userId }),
      setProductIds: (ids) =>
        set({
          productIds: Array.from(new Set(ids)),
        }),
      add: (productId) =>
        set((state) => {
          if (state.productIds.includes(productId)) {
            return state;
          }
          return { productIds: [...state.productIds, productId] };
        }),
      remove: (productId) =>
        set((state) => ({
          productIds: state.productIds.filter((id) => id !== productId),
        })),
      toggle: (productId) => {
        if (get().productIds.includes(productId)) {
          get().remove(productId);
        } else {
          get().add(productId);
        }
      },
      isWishlisted: (productId) => get().productIds.includes(productId),
      clear: () => set({ productIds: [] }),
    }),
    {
      name: "ecomm-wishlist-storage",
      partialize: (state) => ({
        productIds: state.productIds,
        syncedUserId: state.syncedUserId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
