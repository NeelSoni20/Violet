import fs from "node:fs";
import path from "node:path";
import { unstable_cache } from "next/cache";
import mongoose from "mongoose";
import { connectDB, hasValidMongoUri } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeImageList(
  primaryImage?: string,
  extraImages?: unknown,
): { image: string; images: string[] } {
  const list = Array.isArray(extraImages)
    ? extraImages.map((v) => String(v).trim()).filter(Boolean)
    : [];
  const primary = primaryImage?.trim() || list[0] || "/globe.svg";
  const merged = Array.from(
    new Set([primary, ...list].filter((url) => Boolean(url))),
  );
  return {
    image: primary,
    images: merged.length > 0 ? merged : [primary],
  };
}
import type {
  PaginatedProducts,
  ProductFilterOptions,
  ProductFilterParams,
  ProductType,
} from "@/types/product";
import type { ProductInput, ProductUpdateInput } from "@/lib/validations/product.schema";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function serializeProduct(doc: Record<string, unknown>): ProductType {
  const { image, images } = normalizeImageList(
    doc.image ? String(doc.image) : undefined,
    doc.images,
  );

  return {
    _id: doc._id ? String(doc._id) : undefined,
    id: typeof doc.id === "number" ? doc.id : undefined,
    name: String(doc.name ?? ""),
    slug: String(doc.slug ?? ""),
    description: String(doc.description ?? ""),
    price: Number(doc.price ?? 0),
    stock: Number(doc.stock ?? 0),
    category: String(doc.category ?? "general"),
    subcategory: String(doc.subcategory ?? ""),
    brand: String(doc.brand ?? ""),
    image,
    images,
    variants: Array.isArray(doc.variants)
      ? doc.variants.map((v) => String(v)).filter(Boolean)
      : [],
    rating: Number(doc.rating ?? 0),
    reviewCount: Number(doc.reviewCount ?? 0),
    isFeatured: Boolean(doc.isFeatured),
    isActive: doc.isActive !== undefined ? Boolean(doc.isActive) : true,
    createdAt: doc.createdAt ? new Date(String(doc.createdAt)).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(String(doc.updatedAt)).toISOString() : undefined,
  };
}

function readFallbackProducts(): ProductType[] {
  try {
    const filePath = path.join(process.cwd(), "product.json");
    if (!fs.existsSync(filePath)) return [];
    const raw = JSON.parse(fs.readFileSync(filePath, "utf-8")) as Record<
      string,
      unknown
    >[];
    return raw.map((item) => ({
      ...serializeProduct(item),
      _id: item._id ? String(item._id) : String(item.id ?? ""),
    }));
  } catch {
    return [];
  }
}

function filterFallbackProducts(
  items: ProductType[],
  filters: ProductFilterParams,
): PaginatedProducts {
  const limit = Math.max(1, filters.limit ?? 12);
  const skip = Math.max(0, filters.skip ?? 0);

  let data = [...items];

  if (filters.isActive !== undefined) {
    data = data.filter((p) => p.isActive === filters.isActive);
  }
  if (filters.isFeatured !== undefined) {
    data = data.filter((p) => p.isFeatured === filters.isFeatured);
  }
  if (filters.category) {
    const cat = filters.category.toLowerCase();
    data = data.filter((p) => p.category.toLowerCase() === cat);
  }
  if (filters.subcategory) {
    const sub = filters.subcategory.toLowerCase();
    data = data.filter((p) => p.subcategory.toLowerCase() === sub);
  }
  if (filters.brand) {
    const brand = filters.brand.toLowerCase();
    data = data.filter((p) => p.brand.toLowerCase() === brand);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    data = data.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q),
    );
  }
  if (filters.minPrice !== undefined) {
    data = data.filter((p) => p.price >= filters.minPrice!);
  }
  if (filters.maxPrice !== undefined) {
    data = data.filter((p) => p.price <= filters.maxPrice!);
  }

  switch (filters.sort) {
    case "price-asc":
      data.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      data.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      data.sort((a, b) => b.rating - a.rating);
      break;
    case "newest":
    default:
      data.sort(
        (a, b) =>
          new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime(),
      );
      break;
  }

  const total = data.length;
  return {
    items: data.slice(skip, skip + limit),
    total,
    limit,
    skip,
  };
}

export async function getProducts(
  filters: ProductFilterParams = {},
): Promise<PaginatedProducts> {
  const limit = Math.max(1, filters.limit ?? 12);
  const skip = Math.max(0, filters.skip ?? 0);

  if (!hasValidMongoUri()) {
    return filterFallbackProducts(readFallbackProducts(), filters);
  }

  try {
    await connectDB();
  } catch (err) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      return filterFallbackProducts(readFallbackProducts(), filters);
    }
    throw err;
  }

  const query: Record<string, unknown> = {};
  if (filters.isActive !== undefined) query.isActive = filters.isActive;
  if (filters.isFeatured !== undefined) query.isFeatured = filters.isFeatured;
  if (filters.category) query.category = filters.category.toLowerCase();
  if (filters.subcategory) query.subcategory = filters.subcategory.toLowerCase();
  if (filters.brand) {
    query.brand = new RegExp(`^${escapeRegex(filters.brand.trim())}$`, "i");
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const priceQuery: Record<string, number> = {};
    if (filters.minPrice !== undefined) priceQuery.$gte = filters.minPrice;
    if (filters.maxPrice !== undefined) priceQuery.$lte = filters.maxPrice;
    query.price = priceQuery;
  }

  if (filters.search) {
    const regex = new RegExp(escapeRegex(filters.search.trim()), "i");
    query.$or = [{ name: regex }, { description: regex }, { brand: regex }];
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    "price-asc": { price: 1 },
    "price-desc": { price: -1 },
    rating: { rating: -1 },
  };
  const sortOrder = sortMap[filters.sort ?? "newest"] ?? { createdAt: -1 };

  const [docs, total] = await Promise.all([
    Product.find(query).sort(sortOrder).skip(skip).limit(limit).lean(),
    Product.countDocuments(query),
  ]);

  return {
    items: docs.map((doc) => serializeProduct(doc as unknown as Record<string, unknown>)),
    total,
    limit,
    skip,
  };
}

export async function getProductById(
  idOrSlug: string,
): Promise<ProductType | null> {
  const findInFallback = () => {
    const items = readFallbackProducts();
    return (
      items.find(
        (item) =>
          item._id === idOrSlug ||
          String(item.id) === idOrSlug ||
          item.slug === idOrSlug,
      ) ?? null
    );
  };

  if (!hasValidMongoUri()) {
    return findInFallback();
  }

  try {
    await connectDB();
  } catch (err) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      return findInFallback();
    }
    throw err;
  }

  let doc = null;
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    doc = await Product.findById(idOrSlug).lean();
  } else if (/^\d+$/.test(idOrSlug)) {
    doc = await Product.findOne({ id: Number(idOrSlug) }).lean();
  }

  if (!doc) {
    doc = await Product.findOne({ slug: idOrSlug.toLowerCase() }).lean();
  }

  return doc ? serializeProduct(doc as unknown as Record<string, unknown>) : null;
}

export async function getCategories(): Promise<
  { category: string; subcategories: string[]; count: number }[]
> {
  const { items } = await getProducts({ isActive: true, limit: 500 });
  const map = new Map<
    string,
    { subcategories: Set<string>; count: number }
  >();

  for (const item of items) {
    const cat = item.category || "general";
    const entry = map.get(cat) ?? { subcategories: new Set<string>(), count: 0 };
    entry.count += 1;
    if (item.subcategory) {
      entry.subcategories.add(item.subcategory);
    }
    map.set(cat, entry);
  }

  return Array.from(map.entries()).map(([category, data]) => ({
    category,
    subcategories: Array.from(data.subcategories),
    count: data.count,
  }));
}

export async function getProductFilterOptions(): Promise<ProductFilterOptions> {
  const { items } = await getProducts({ isActive: true, limit: 500 });

  const categorySet = new Set<string>();
  const subMap = new Map<string, { category: string; subcategory: string }>();
  const brandSet = new Set<string>();
  let min = Number.POSITIVE_INFINITY;
  let max = 0;

  for (const item of items) {
    if (item.category) categorySet.add(item.category.toLowerCase());
    if (item.category && item.subcategory) {
      const key = `${item.category.toLowerCase()}::${item.subcategory.toLowerCase()}`;
      if (!subMap.has(key)) {
        subMap.set(key, {
          category: item.category.toLowerCase(),
          subcategory: item.subcategory.toLowerCase(),
        });
      }
    }
    if (item.brand) brandSet.add(item.brand);
    if (item.price < min) min = item.price;
    if (item.price > max) max = item.price;
  }

  return {
    categories: Array.from(categorySet).sort(),
    subcategories: Array.from(subMap.values()).sort((a, b) =>
      a.subcategory.localeCompare(b.subcategory),
    ),
    brands: Array.from(brandSet).sort((a, b) => a.localeCompare(b)),
    priceRange: {
      min: Number.isFinite(min) ? Math.floor(min) : 0,
      max: max > 0 ? Math.ceil(max) : 500,
    },
  };
}

export async function createProduct(input: ProductInput): Promise<ProductType> {
  await connectDB();
  const slug = input.slug || `${slugify(input.name)}-${Date.now().toString(36)}`;
  const { image, images } = normalizeImageList(input.image, input.images);
  const variants = Array.from(
    new Set((input.variants ?? []).map((v) => v.trim()).filter(Boolean)),
  );
  const doc = await Product.create({
    ...input,
    slug,
    image,
    images,
    variants,
    category: input.category.toLowerCase(),
    subcategory: (input.subcategory ?? "").toLowerCase(),
  });
  return serializeProduct(doc.toObject() as unknown as Record<string, unknown>);
}

export async function updateProduct(
  id: string,
  input: ProductUpdateInput,
): Promise<ProductType | null> {
  await connectDB();
  const payload: Record<string, unknown> = { ...input };
  if (typeof input.category === "string") {
    payload.category = input.category.toLowerCase();
  }
  if (typeof input.subcategory === "string") {
    payload.subcategory = input.subcategory.toLowerCase();
  }
  if (input.images !== undefined || input.image !== undefined) {
    const normalized = normalizeImageList(input.image, input.images);
    payload.image = normalized.image;
    payload.images = normalized.images;
  }
  if (input.variants !== undefined) {
    payload.variants = Array.from(
      new Set(input.variants.map((v) => v.trim()).filter(Boolean)),
    );
  }

  const doc = await Product.findByIdAndUpdate(id, payload, {
    returnDocument: "after",
    runValidators: true,
  }).lean();

  return doc ? serializeProduct(doc as unknown as Record<string, unknown>) : null;
}

export async function deleteProduct(id: string): Promise<{
  deleted: boolean;
  mode: "soft" | "hard" | null;
}> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { deleted: false, mode: null };
  }
  await connectDB();

  const hasExistingOrders = Boolean(
    await Order.exists({ "items.product": id }),
  );

  if (hasExistingOrders) {
    const archived = await Product.findByIdAndUpdate(
      id,
      { $set: { isActive: false, isFeatured: false } },
      { returnDocument: "after" },
    ).lean();
    return { deleted: Boolean(archived), mode: archived ? "soft" : null };
  }

  const deleted = await Product.findByIdAndDelete(id);
  return { deleted: Boolean(deleted), mode: deleted ? "hard" : null };
}

export const getCachedActiveProducts = unstable_cache(
  async () => getProducts({ isActive: true, limit: 500 }),
  ["active-products"],
  { revalidate: 60, tags: ["products"] },
);

export function getCachedProductById(idOrSlug: string) {
  return unstable_cache(
    async () => getProductById(idOrSlug),
    ["product-by-id", idOrSlug],
    { revalidate: 60, tags: ["products", `product-${idOrSlug}`] },
  )();
}

export const getCachedCategories = unstable_cache(
  async () => getCategories(),
  ["product-categories"],
  { revalidate: 60, tags: ["products", "categories"] },
);

export const getCachedProductFilterOptions = unstable_cache(
  async () => getProductFilterOptions(),
  ["product-filter-options"],
  { revalidate: 60, tags: ["products"] },
);
