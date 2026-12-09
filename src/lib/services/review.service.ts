import { unstable_cache } from "next/cache";
import mongoose from "mongoose";
import { connectDB, hasValidMongoUri } from "@/lib/mongodb";
import type {
  CreateReviewInput,
  UpdateReviewInput,
} from "@/lib/validations/review.schema";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Review from "@/models/Review";
import type { ReviewType } from "@/types/review";

export class ReviewError extends Error {
  statusCode: 400 | 403 | 404 | 409;

  constructor(statusCode: 400 | 403 | 404 | 409, message: string) {
    super(message);
    this.name = "ReviewError";
    this.statusCode = statusCode;
  }
}

function serializeReview(doc: Record<string, unknown>): ReviewType {
  const rawProduct = doc.product;
  const isPopulatedProduct =
    rawProduct !== null &&
    typeof rawProduct === "object" &&
    "_id" in rawProduct &&
    "name" in rawProduct;
  const populatedProduct = isPopulatedProduct
    ? (rawProduct as Record<string, unknown>)
    : null;

  return {
    _id: String(doc._id),
    productId: populatedProduct
      ? String(populatedProduct._id)
      : String(doc.product),
    productName: populatedProduct?.name
      ? String(populatedProduct.name)
      : undefined,
    productSlug: populatedProduct?.slug
      ? String(populatedProduct.slug)
      : undefined,
    userId: String(doc.user),
    userName: String(doc.userName ?? "Customer"),
    rating: Number(doc.rating ?? 5),
    title: doc.title ? String(doc.title) : "",
    comment: String(doc.comment ?? ""),
    isApproved: doc.isApproved !== undefined ? Boolean(doc.isApproved) : true,
    verifiedPurchase:
      doc.verifiedPurchase !== undefined ? Boolean(doc.verifiedPurchase) : true,
    createdAt: doc.createdAt
      ? new Date(String(doc.createdAt)).toISOString()
      : undefined,
    updatedAt: doc.updatedAt
      ? new Date(String(doc.updatedAt)).toISOString()
      : undefined,
  };
}

async function resolveProductDoc(idOrSlug: string) {
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Product.findById(idOrSlug).lean();
    if (byId) return byId;
  }
  if (/^\d+$/.test(idOrSlug)) {
    const byNum = await Product.findOne({ id: Number(idOrSlug) }).lean();
    if (byNum) return byNum;
  }
  return Product.findOne({ slug: idOrSlug.toLowerCase() }).lean();
}

async function syncProductRating(productId: string | mongoose.Types.ObjectId) {
  const stats = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(String(productId)),
        isApproved: true,
      },
    },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avg = stats[0]?.avgRating ? Number(stats[0].avgRating.toFixed(1)) : 0;
  const count = stats[0]?.count ?? 0;

  await Product.findByIdAndUpdate(productId, {
    rating: avg,
    reviewCount: count,
  });
}

export async function getReviewsByProductId(
  productIdOrSlug: string,
): Promise<ReviewType[]> {
  if (!hasValidMongoUri()) {
    return [];
  }

  try {
    await connectDB();
  } catch (err) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      return [];
    }
    throw err;
  }
  let resolvedId = productIdOrSlug;
  if (!mongoose.Types.ObjectId.isValid(productIdOrSlug)) {
    const prod = await resolveProductDoc(productIdOrSlug);
    if (!prod) return [];
    resolvedId = String(prod._id);
  }

  const docs = await Review.find({ product: resolvedId, isApproved: true })
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((doc) =>
    serializeReview(doc as unknown as Record<string, unknown>),
  );
}

export async function getUserReviewEligibility(
  userId: string,
  productIdOrSlug: string,
): Promise<{
  hasDeliveredPurchase: boolean;
  canReview: boolean;
  existingReview: ReviewType | null;
}> {
  if (!hasValidMongoUri() || !mongoose.Types.ObjectId.isValid(userId)) {
    return {
      hasDeliveredPurchase: false,
      canReview: false,
      existingReview: null,
    };
  }

  await connectDB();
  const product = await resolveProductDoc(productIdOrSlug);
  if (!product || !product.isActive) {
    return {
      hasDeliveredPurchase: false,
      canReview: false,
      existingReview: null,
    };
  }

  const [deliveredOrder, existingDoc] = await Promise.all([
    Order.exists({
      user: userId,
      status: "DELIVERED",
      "items.product": product._id,
    }),
    Review.findOne({ product: product._id, user: userId }).lean(),
  ]);

  const hasDeliveredPurchase = Boolean(deliveredOrder);
  const existingReview = existingDoc
    ? serializeReview(existingDoc as unknown as Record<string, unknown>)
    : null;

  return {
    hasDeliveredPurchase,
    canReview: hasDeliveredPurchase && !existingReview,
    existingReview,
  };
}

export async function createReview(
  productIdOrSlug: string,
  userId: string,
  userName: string,
  input: CreateReviewInput,
): Promise<ReviewType> {
  await connectDB();

  const product = await resolveProductDoc(productIdOrSlug);
  if (!product || !product.isActive) {
    throw new ReviewError(404, "Product not found");
  }

  const [hasDeliveredOrder, existingReview] = await Promise.all([
    Order.exists({
      user: userId,
      status: "DELIVERED",
      "items.product": product._id,
    }),
    Review.findOne({ product: product._id, user: userId }).lean(),
  ]);

  if (!hasDeliveredOrder) {
    throw new ReviewError(
      403,
      "Only customers with a delivered order containing this product can submit a review.",
    );
  }

  if (existingReview) {
    throw new ReviewError(
      409,
      "You have already reviewed this product. You can edit or delete your existing review.",
    );
  }

  try {
    const review = await Review.create({
      product: product._id,
      user: userId,
      userName,
      rating: input.rating,
      title: input.title ?? "",
      comment: input.comment,
      isApproved: true,
      verifiedPurchase: true,
    });

    await syncProductRating(product._id);

    const serialized = serializeReview(
      review.toObject() as unknown as Record<string, unknown>,
    );
    serialized.productName = String(product.name);
    serialized.productSlug = String(product.slug);
    return serialized;
  } catch (err) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: number }).code === 11000
    ) {
      throw new ReviewError(
        409,
        "You have already reviewed this product. You can edit or delete your existing review.",
      );
    }
    throw err;
  }
}

export async function updateReview(
  reviewId: string,
  userId: string,
  input: UpdateReviewInput,
): Promise<ReviewType> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ReviewError(404, "Review not found");
  }

  await connectDB();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ReviewError(404, "Review not found");
  }

  if (review.user.toString() !== userId) {
    throw new ReviewError(403, "You can only edit your own review.");
  }

  review.rating = input.rating;
  review.title = input.title ?? "";
  review.comment = input.comment;
  await review.save();

  await syncProductRating(review.product);
  const product = await Product.findById(review.product).select("name slug").lean();

  const serialized = serializeReview(
    review.toObject() as unknown as Record<string, unknown>,
  );
  if (product) {
    serialized.productName = String(product.name);
    serialized.productSlug = String(product.slug);
  }
  return serialized;
}

export async function getAllReviews(limit = 100): Promise<ReviewType[]> {
  if (!hasValidMongoUri()) return [];
  await connectDB();
  const docs = await Review.find()
    .populate("product", "name slug")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return docs.map((doc) =>
    serializeReview(doc as unknown as Record<string, unknown>),
  );
}

export async function deleteReview(
  reviewId: string,
  actor?: { userId: string; role: "USER" | "ADMIN" },
): Promise<{
  deleted: boolean;
  productId?: string;
  productSlug?: string;
}> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { deleted: false };
  }

  await connectDB();
  const existing = await Review.findById(reviewId);
  if (!existing) {
    return { deleted: false };
  }

  if (
    actor &&
    actor.role !== "ADMIN" &&
    existing.user.toString() !== actor.userId
  ) {
    throw new ReviewError(403, "You can only delete your own review.");
  }

  await Review.findByIdAndDelete(reviewId);
  await syncProductRating(existing.product);

  const product = await Product.findById(existing.product)
    .select("slug")
    .lean();

  return {
    deleted: true,
    productId: String(existing.product),
    productSlug: product?.slug ? String(product.slug) : undefined,
  };
}

export function getCachedReviewsByProductId(productId: string) {
  return unstable_cache(
    async () => getReviewsByProductId(productId),
    ["product-reviews", productId],
    { revalidate: 60, tags: ["reviews", `reviews-${productId}`] },
  )();
}
