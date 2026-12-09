import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  variant: z.string().trim().optional().default(""),
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

export const updateCartItemSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  variant: z.string().trim().optional().default(""),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const mergeCartSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().trim().min(1),
      variant: z.string().trim().optional().default(""),
      quantity: z.coerce.number().int().min(1).max(99),
    }),
  ),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type MergeCartInput = z.infer<typeof mergeCartSchema>;
