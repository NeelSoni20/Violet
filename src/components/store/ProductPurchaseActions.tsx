"use client";

import { useState, type ReactNode } from "react";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { QuantitySelector } from "./QuantitySelector";
import { VariantSelector } from "./VariantSelector";
import { WishlistButton } from "./WishlistButton";

type ProductPurchaseProps = {
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  stock: number;
  category: string;
  variants: string[];
  children?: ReactNode;
};

export function ProductPurchaseActions({
  productId,
  name,
  slug,
  price,
  image,
  stock,
  variants,
  children,
}: ProductPurchaseProps) {
  const [selectedVariant, setSelectedVariant] = useState(variants[0] ?? "");
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="space-y-4">
      <VariantSelector
        variants={variants}
        selected={selectedVariant}
        onSelect={setSelectedVariant}
      />

      <div className="flex flex-wrap items-center gap-3">
        <QuantitySelector
          quantity={quantity}
          max={stock > 0 ? stock : 1}
          onChange={setQuantity}
        />

        <AddToCartButton
          product={{
            productId,
            name,
            slug,
            price,
            image,
            stock,
            variant: selectedVariant || undefined,
          }}
          quantity={quantity}
          className="flex-1 sm:flex-none sm:min-w-40"
        />

        <WishlistButton productId={productId} showLabel />
      </div>

      {children ? <div className="pt-2">{children}</div> : null}
    </div>
  );
}
