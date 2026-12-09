"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth-helpers";
import {
  addItemToCart,
  clearUserCart,
  mergeCartItems,
  removeCartItem,
  updateCartItemQuantity,
} from "@/lib/services/cart.service";
import {
  addToCartSchema,
  mergeCartSchema,
  updateCartItemSchema,
} from "@/lib/validations/cart.schema";
import type { ActionResult } from "./auth.actions";

export async function addToCartAction(
  productId: string,
  quantity = 1,
  variant = "",
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = addToCartSchema.safeParse({ productId, quantity, variant });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid cart item",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const cart = await addItemToCart(
    user.id,
    parsed.data.productId,
    parsed.data.quantity,
    parsed.data.variant,
  );
  revalidatePath("/cart");
  return { success: true, data: cart };
}

export async function mergeCartAction(
  items: Array<{ productId: string; variant?: string; quantity: number }>,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = mergeCartSchema.safeParse({ items });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid cart payload",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const cart = await mergeCartItems(user.id, parsed.data.items);
  revalidatePath("/cart");
  return { success: true, data: cart };
}

export async function updateCartItemAction(
  productId: string,
  quantity: number,
  variant = "",
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = updateCartItemSchema.safeParse({
    productId,
    quantity,
    variant,
  });
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid quantity",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const cart = await updateCartItemQuantity(
    user.id,
    parsed.data.productId,
    parsed.data.quantity,
    parsed.data.variant,
  );
  revalidatePath("/cart");
  return { success: true, data: cart };
}

export async function removeCartItemAction(
  productId: string,
  variant = "",
): Promise<ActionResult> {
  const user = await requireUser();
  const cart = await removeCartItem(user.id, productId, variant);
  revalidatePath("/cart");
  return { success: true, data: cart };
}

export async function clearCartAction(): Promise<ActionResult> {
  const user = await requireUser();
  await clearUserCart(user.id);
  revalidatePath("/cart");
  return { success: true };
}
