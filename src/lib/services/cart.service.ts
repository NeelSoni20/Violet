import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product, { type ProductDocument } from "@/models/Product";
import type { CartItemType, CartType } from "@/types/cart";

async function findProductDoc(
  productIdOrSlug: string,
): Promise<ProductDocument | null> {
  if (mongoose.Types.ObjectId.isValid(productIdOrSlug)) {
    const byId = await Product.findById(productIdOrSlug).lean();
    if (byId) return byId as ProductDocument;
  }
  if (/^\d+$/.test(productIdOrSlug)) {
    const byNum = await Product.findOne({ id: Number(productIdOrSlug) }).lean();
    if (byNum) return byNum as ProductDocument;
  }
  const bySlug = await Product.findOne({
    slug: productIdOrSlug.toLowerCase(),
  }).lean();
  return (bySlug as ProductDocument | null) ?? null;
}

function clampQty(qty: number, stock: number): number {
  return Math.min(stock, Math.max(1, Math.floor(qty)));
}

async function normalizeAndPersistCart(
  userId: string,
  rawItems: Array<{
    productId: string;
    variant?: string;
    quantity: number;
  }>,
): Promise<CartType> {
  const mergedMap = new Map<
    string,
    { product: ProductDocument; variant: string; quantity: number }
  >();

  for (const raw of rawItems) {
    const product = await findProductDoc(raw.productId);
    if (!product || !product.isActive || product.stock <= 0) {
      continue;
    }

    const variant = (raw.variant ?? "").trim();
    const key = `${product._id.toString()}::${variant}`;
    const existing = mergedMap.get(key);

    if (existing) {
      existing.quantity = clampQty(
        existing.quantity + raw.quantity,
        product.stock,
      );
    } else {
      mergedMap.set(key, {
        product,
        variant,
        quantity: clampQty(raw.quantity, product.stock),
      });
    }
  }

  const dbItems = Array.from(mergedMap.values()).map((entry) => ({
    product: entry.product._id,
    name: entry.product.name,
    slug: entry.product.slug,
    price: entry.product.price,
    quantity: entry.quantity,
    image: entry.product.image,
    variant: entry.variant,
  }));

  const saved = await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, returnDocument: "after" },
  ).lean();

  const items: CartItemType[] = Array.from(mergedMap.values()).map((entry) => ({
    productId: entry.product._id.toString(),
    name: entry.product.name,
    slug: entry.product.slug,
    price: entry.product.price,
    quantity: entry.quantity,
    image: entry.product.image,
    stock: entry.product.stock,
    variant: entry.variant || undefined,
  }));

  return {
    _id: saved?._id?.toString(),
    userId,
    items,
    updatedAt: saved?.updatedAt ? new Date(saved.updatedAt).toISOString() : undefined,
  };
}

export async function getCartByUserId(userId: string): Promise<CartType> {
  await connectDB();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return { userId, items: [] };
  }

  return normalizeAndPersistCart(
    userId,
    cart.items.map((item) => ({
      productId: item.product.toString(),
      variant: item.variant ?? "",
      quantity: item.quantity,
    })),
  );
}

export async function mergeCartItems(
  userId: string,
  incomingItems: Array<{
    productId: string;
    variant?: string;
    quantity: number;
  }>,
): Promise<CartType> {
  await connectDB();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const combined = [
    ...(existingCart?.items ?? []).map((item) => ({
      productId: item.product.toString(),
      variant: item.variant ?? "",
      quantity: item.quantity,
    })),
    ...incomingItems.map((item) => ({
      productId: item.productId,
      variant: item.variant ?? "",
      quantity: item.quantity,
    })),
  ];

  return normalizeAndPersistCart(userId, combined);
}

export async function addItemToCart(
  userId: string,
  productId: string,
  quantity = 1,
  variant = "",
): Promise<CartType> {
  await connectDB();

  const product = await findProductDoc(productId);
  if (!product || !product.isActive) {
    throw new Error("Product is not available");
  }
  if (product.stock <= 0) {
    throw new Error("Product is out of stock");
  }

  const existingCart = await Cart.findOne({ user: userId }).lean();
  const combined = [
    ...(existingCart?.items ?? []).map((item) => ({
      productId: item.product.toString(),
      variant: item.variant ?? "",
      quantity: item.quantity,
    })),
    {
      productId: product._id.toString(),
      variant: variant.trim(),
      quantity,
    },
  ];

  return normalizeAndPersistCart(userId, combined);
}

export async function updateCartItemQuantity(
  userId: string,
  productId: string,
  quantity: number,
  variant = "",
): Promise<CartType> {
  await connectDB();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart) {
    return { userId, items: [] };
  }

  const product = await findProductDoc(productId);
  const resolvedId = product ? product._id.toString() : productId;
  const targetVariant = variant.trim();

  const nextItems = cart.items
    .map((item) => {
      const sameProduct =
        item.product.toString() === resolvedId ||
        item.product.toString() === productId;
      const sameVariant = (item.variant ?? "").trim() === targetVariant;
      if (sameProduct && sameVariant) {
        return {
          productId: item.product.toString(),
          variant: item.variant ?? "",
          quantity: Math.max(1, quantity),
        };
      }
      return {
        productId: item.product.toString(),
        variant: item.variant ?? "",
        quantity: item.quantity,
      };
    })
    .filter((item) => item.quantity >= 1);

  return normalizeAndPersistCart(userId, nextItems);
}

export async function removeCartItem(
  userId: string,
  productId: string,
  variant = "",
): Promise<CartType> {
  await connectDB();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart) {
    return { userId, items: [] };
  }

  const product = await findProductDoc(productId);
  const resolvedId = product ? product._id.toString() : productId;
  const targetVariant = variant.trim();

  const remaining = cart.items
    .filter((item) => {
      const sameProduct =
        item.product.toString() === resolvedId ||
        item.product.toString() === productId;
      const sameVariant = (item.variant ?? "").trim() === targetVariant;
      return !(sameProduct && sameVariant);
    })
    .map((item) => ({
      productId: item.product.toString(),
      variant: item.variant ?? "",
      quantity: item.quantity,
    }));

  return normalizeAndPersistCart(userId, remaining);
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectDB();
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true },
  );
}
