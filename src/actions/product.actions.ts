"use server";

import { requireAdminAction } from "@/lib/auth-helpers";
import { revalidateProductCatalog } from "@/lib/revalidation";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import {
  productInputSchema,
  productUpdateSchema,
  type ProductInput,
  type ProductUpdateInput,
} from "@/lib/validations/product.schema";
import type { ActionResult } from "./auth.actions";

function parseListField(raw: FormDataEntryValue | null): string[] {
  if (!raw || typeof raw !== "string") return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v).trim()).filter(Boolean);
      }
    } catch {
      // fall through to delimiter split
    }
  }
  return trimmed
    .split(/[\n,]/)
    .map((v) => v.trim())
    .filter(Boolean);
}

function normalizeFormDataInput(formData: FormData): Record<string, unknown> {
  const images = parseListField(formData.get("images"));
  const imageInput = String(formData.get("image") ?? "").trim();
  const primaryImage = imageInput || images[0] || "/globe.svg";
  const slugVal = String(formData.get("slug") ?? "").trim();

  return {
    name: formData.get("name"),
    ...(slugVal ? { slug: slugVal } : {}),
    description: formData.get("description") ?? "",
    price: formData.get("price"),
    stock: formData.get("stock") ?? 0,
    category: formData.get("category") ?? "general",
    subcategory: formData.get("subcategory") ?? "",
    brand: formData.get("brand") ?? "",
    image: primaryImage,
    images: images.length > 0 ? images : [primaryImage],
    variants: parseListField(formData.get("variants")),
    isFeatured:
      formData.get("isFeatured") === "on" ||
      formData.get("isFeatured") === "true",
    isActive: formData.get("isActive") !== "false" && formData.get("isActive") !== null
      ? formData.get("isActive") === "on" || formData.get("isActive") === "true"
      : true,
  };
}

export async function createProductAction(
  payload: FormData | ProductInput,
): Promise<ActionResult> {
  const auth = await requireAdminAction();
  if (!auth.user) {
    return {
      success: false,
      statusCode: auth.statusCode,
      message: auth.message,
    };
  }

  const raw =
    payload instanceof FormData ? normalizeFormDataInput(payload) : payload;
  const parsed = productInputSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid product data",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const product = await createProduct(parsed.data);
  revalidateProductCatalog(product._id);

  return {
    success: true,
    message: "Product created",
    data: product,
  };
}

export async function updateProductAction(
  productId: string,
  payload: FormData | ProductUpdateInput,
): Promise<ActionResult> {
  const auth = await requireAdminAction();
  if (!auth.user) {
    return {
      success: false,
      statusCode: auth.statusCode,
      message: auth.message,
    };
  }

  const raw =
    payload instanceof FormData ? normalizeFormDataInput(payload) : payload;
  const parsed = productUpdateSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid product update",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const updated = await updateProduct(productId, parsed.data);
  if (!updated) {
    return { success: false, message: "Product not found" };
  }

  revalidateProductCatalog(productId);

  return { success: true, message: "Product updated", data: updated };
}

export async function deleteProductAction(
  productId: string,
): Promise<ActionResult> {
  const auth = await requireAdminAction();
  if (!auth.user) {
    return {
      success: false,
      statusCode: auth.statusCode,
      message: auth.message,
    };
  }
  const result = await deleteProduct(productId);
  if (!result.deleted) {
    return { success: false, message: "Product not found" };
  }

  revalidateProductCatalog(productId);
  return {
    success: true,
    message:
      result.mode === "soft"
        ? "Product archived (has existing orders) and hidden from storefront."
        : "Product permanently deleted.",
    data: result,
  };
}
