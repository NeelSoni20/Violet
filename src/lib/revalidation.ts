import { revalidatePath, revalidateTag } from "next/cache";

export function revalidateProductCatalog(productId?: string) {
  revalidateTag("products", { expire: 0 });
  revalidateTag("categories", { expire: 0 });
  if (productId) {
    revalidateTag(`product-${productId}`, { expire: 0 });
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/categories/[...slug]", "page");
  revalidatePath("/products/[id]", "page");
  if (productId) {
    revalidatePath(`/products/${productId}`);
  }
  revalidatePath("/admin/products");
}

export function revalidateProductReviews(
  productId: string,
  productSlug?: string,
) {
  revalidateTag("reviews", { expire: 0 });
  revalidateTag(`reviews-${productId}`, { expire: 0 });
  revalidateTag("products", { expire: 0 });
  revalidateTag(`product-${productId}`, { expire: 0 });
  if (productSlug && productSlug !== productId) {
    revalidateTag(`product-${productSlug}`, { expire: 0 });
    revalidatePath(`/products/${productSlug}`);
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/products/[id]", "page");
  revalidatePath(`/products/${productId}`);
  revalidatePath("/admin/reviews");
}

export function revalidateOrderRoutes(orderId?: string) {
  revalidatePath("/orders");
  if (orderId) {
    revalidatePath(`/orders/${orderId}`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  if (orderId) {
    revalidatePath(`/admin/orders/${orderId}`);
  }
}
