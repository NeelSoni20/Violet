import { z } from "zod";

export const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(160),
  slug: z
    .string()
    .trim()
    .regex(
      /^$|^[a-z0-9-]+$/,
      "Slug must contain lowercase letters, numbers, and hyphens",
    )
    .max(180),
  description: z.string().trim().max(4000),
  price: z
    .number({ message: "Price must be a valid number" })
    .min(0, "Price must be zero or greater"),
  stock: z
    .number({ message: "Stock must be a valid integer" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  category: z.string().trim().min(1, "Category is required"),
  subcategory: z.string().trim(),
  brand: z.string().trim(),
  image: z.string().trim(),
  images: z.array(z.string().trim().min(1)),
  variants: z.array(z.string().trim().min(1)),
  isFeatured: z.boolean(),
  isActive: z.boolean(),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain lowercase letters, numbers, and hyphens",
    )
    .optional(),
  description: z.string().trim().max(4000).default(""),
  price: z.coerce.number().min(0, "Price must be zero or greater"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").default(0),
  category: z.string().trim().min(1, "Category is required").default("general"),
  subcategory: z.string().trim().default(""),
  brand: z.string().trim().default(""),
  image: z.string().trim().default("/globe.svg"),
  images: z.array(z.string().trim().min(1)).default([]),
  variants: z.array(z.string().trim().min(1)).default([]),
  isFeatured: z.coerce.boolean().default(false),
  isActive: z.coerce.boolean().default(true),
});

export const productUpdateSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(160).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain lowercase letters, numbers, and hyphens",
    )
    .optional(),
  description: z.string().trim().max(4000).optional(),
  price: z.coerce.number().min(0, "Price must be zero or greater").optional(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").optional(),
  category: z.string().trim().min(1, "Category is required").optional(),
  subcategory: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  image: z.string().trim().min(1).optional(),
  images: z.array(z.string().trim().min(1)).optional(),
  variants: z.array(z.string().trim().min(1)).optional(),
  isFeatured: z.coerce.boolean().optional(),
  isActive: z.coerce.boolean().optional(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
