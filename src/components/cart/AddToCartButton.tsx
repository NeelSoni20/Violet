"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useCartActions } from "@/lib/hooks/useCartActions";
import type { CartItemType } from "@/types/cart";

export function AddToCartButton({
  product,
  quantity = 1,
  className = "",
}: {
  product: Omit<CartItemType, "quantity">;
  quantity?: number;
  className?: string;
}) {
  const { addItem } = useCartActions();
  const [added, setAdded] = useState(false);

  async function handleAdd() {
    await addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <Button
      type="button"
      onClick={() => void handleAdd()}
      disabled={product.stock !== undefined && product.stock <= 0}
      className={className}
    >
      {product.stock !== undefined && product.stock <= 0
        ? "Out of Stock"
        : added
          ? "Added!"
          : "Add to Cart"}
    </Button>
  );
}
