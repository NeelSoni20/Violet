import mongoose from "mongoose";
import { connectDB, hasValidMongoUri } from "@/lib/mongodb";
import {
  STOCK_RESTORING_STATUSES,
  validateOrderTransition,
} from "@/lib/order-status";
import type { CreateOrderInput } from "@/lib/validations/order.schema";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";
import type { OrderActorRole, OrderStatus, OrderType } from "@/types/order";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export class OrderTransitionError extends Error {
  statusCode: 400 | 403 | 404 | 409;

  constructor(statusCode: 400 | 403 | 404 | 409, message: string) {
    super(message);
    this.name = "OrderTransitionError";
    this.statusCode = statusCode;
  }
}

function serializeOrder(doc: Record<string, unknown>): OrderType {
  const items = Array.isArray(doc.items) ? doc.items : [];
  const history = Array.isArray(doc.statusHistory) ? doc.statusHistory : [];
  const rawAddr = (doc.shippingAddress ?? {}) as Record<string, unknown>;
  const rawUser = doc.user;
  const isPopulatedUser =
    rawUser !== null &&
    typeof rawUser === "object" &&
    "_id" in rawUser &&
    ("email" in rawUser || "name" in rawUser);
  const populatedUser = isPopulatedUser
    ? (rawUser as Record<string, unknown>)
    : null;

  return {
    _id: String(doc._id),
    orderNumber: String(doc.orderNumber),
    userId: populatedUser ? String(populatedUser._id) : String(doc.user),
    customerName: populatedUser?.name ? String(populatedUser.name) : undefined,
    customerEmail: populatedUser?.email
      ? String(populatedUser.email)
      : undefined,
    items: items.map((item: Record<string, unknown>) => ({
      productId: String(item.product),
      name: String(item.name),
      price: Number(item.price),
      quantity: Number(item.quantity),
      image: item.image ? String(item.image) : undefined,
      variant: item.variant ? String(item.variant) : undefined,
    })),
    shippingAddress: {
      fullName: String(rawAddr.fullName ?? ""),
      phone: String(rawAddr.phone ?? ""),
      addressLine: String(rawAddr.addressLine ?? rawAddr.street ?? ""),
      city: String(rawAddr.city ?? ""),
      state: String(rawAddr.state ?? ""),
      pincode: String(rawAddr.pincode ?? rawAddr.postalCode ?? ""),
    },
    paymentMethod: "COD",
    subtotal: Number(doc.subtotal),
    shippingCost: Number(doc.shippingCost),
    tax: Number(doc.tax ?? 0),
    total: Number(doc.total),
    status: doc.status as OrderStatus,
    deliveredAt: doc.deliveredAt
      ? new Date(String(doc.deliveredAt)).toISOString()
      : undefined,
    statusHistory: history.map((entry: Record<string, unknown>) => ({
      status: entry.status as OrderStatus,
      changedBy: String(entry.changedBy ?? "system"),
      changedByName: entry.changedByName
        ? String(entry.changedByName)
        : undefined,
      role: (entry.role as OrderActorRole) ?? "SYSTEM",
      changedAt: entry.changedAt
        ? new Date(String(entry.changedAt)).toISOString()
        : new Date().toISOString(),
      note: entry.note ? String(entry.note) : undefined,
    })),
    createdAt: doc.createdAt
      ? new Date(String(doc.createdAt)).toISOString()
      : undefined,
    updatedAt: doc.updatedAt
      ? new Date(String(doc.updatedAt)).toISOString()
      : undefined,
  };
}

function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ORD-${stamp}-${rand}`;
}

export async function createOrder(
  userId: string,
  input: CreateOrderInput,
  userName?: string,
): Promise<OrderType> {
  await connectDB();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new Error("Your cart is empty");
  }

  const resolvedItems: Array<{
    product: mongoose.Types.ObjectId;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    variant?: string;
  }> = [];

  for (const cartItem of cart.items) {
    const product = await Product.findById(cartItem.product).lean();
    if (!product || !product.isActive) {
      throw new Error(
        `"${cartItem.name}" is no longer available. Please update your cart.`,
      );
    }
    if (product.stock < cartItem.quantity) {
      throw new Error(
        product.stock <= 0
          ? `"${product.name}" is out of stock.`
          : `Only ${product.stock} unit(s) of "${product.name}" available in stock.`,
      );
    }

    resolvedItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: cartItem.quantity,
      image: product.image,
      variant: cartItem.variant ?? "",
    });
  }

  const subtotal = Number(
    resolvedItems
      .reduce((sum, item) => sum + item.price * item.quantity, 0)
      .toFixed(2),
  );
  const shippingCost = subtotal >= 100 ? 0 : 9.99;
  const tax = 0;
  const total = Number((subtotal + shippingCost + tax).toFixed(2));
  const now = new Date();

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: userId,
    items: resolvedItems,
    shippingAddress: input.shippingAddress,
    paymentMethod: "COD",
    subtotal,
    shippingCost,
    tax,
    total,
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: userId,
        changedByName: userName ?? input.shippingAddress.fullName,
        role: "USER",
        changedAt: now,
        note: "Order placed (Cash on Delivery)",
      },
    ],
  });

  for (const item of resolvedItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity },
    });
  }

  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });

  return serializeOrder(order.toObject() as unknown as Record<string, unknown>);
}

export async function getOrdersByUserId(userId: string): Promise<OrderType[]> {
  if (!hasValidMongoUri()) {
    return [];
  }
  await connectDB();
  const docs = await Order.find({ user: userId }).sort({ createdAt: -1 }).lean();
  return docs.map((doc) =>
    serializeOrder(doc as unknown as Record<string, unknown>),
  );
}

export async function getOrderById(orderId: string): Promise<OrderType | null> {
  if (!hasValidMongoUri() || !mongoose.Types.ObjectId.isValid(orderId)) {
    return null;
  }
  await connectDB();
  const doc = await Order.findById(orderId)
    .populate("user", "name email")
    .lean();
  return doc ? serializeOrder(doc as unknown as Record<string, unknown>) : null;
}

export async function getAllOrders(limit = 50): Promise<OrderType[]> {
  if (!hasValidMongoUri()) {
    return [];
  }
  await connectDB();
  const docs = await Order.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return docs.map((doc) =>
    serializeOrder(doc as unknown as Record<string, unknown>),
  );
}

export async function getAdminOrders(params: {
  status?: OrderStatus | "ALL";
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  orders: OrderType[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}> {
  const limit = Math.max(1, Math.min(50, params.limit ?? 15));
  const requestedPage = Math.max(1, params.page ?? 1);

  if (!hasValidMongoUri()) {
    return {
      orders: [],
      total: 0,
      page: 1,
      totalPages: 1,
      limit,
    };
  }

  await connectDB();

  const query: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    query.status = params.status;
  }

  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    const regex = new RegExp(escapeRegex(trimmedSearch), "i");
    const matchingUsers = await User.find({
      $or: [{ email: regex }, { name: regex }],
    })
      .select("_id")
      .lean();
    const userIds = matchingUsers.map((u) => u._id);

    query.$or = [
      { orderNumber: regex },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const total = await Order.countDocuments(query);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(requestedPage, totalPages);
  const skip = (page - 1) * limit;

  const docs = await Order.find(query)
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    orders: docs.map((doc) =>
      serializeOrder(doc as unknown as Record<string, unknown>),
    ),
    total,
    page,
    totalPages,
    limit,
  };
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorName?: string;
  actorRole: "USER" | "ADMIN";
  reason?: string;
}): Promise<OrderType> {
  await connectDB();

  const { orderId, nextStatus, actorId, actorName, actorRole, reason } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new OrderTransitionError(404, "Order not found");
  }

  const currentOrder = await Order.findById(orderId).lean();
  if (!currentOrder) {
    throw new OrderTransitionError(404, "Order not found");
  }

  if (actorRole === "USER" && currentOrder.user.toString() !== actorId) {
    throw new OrderTransitionError(
      403,
      "You are not authorized to modify this order",
    );
  }

  const currentStatus = currentOrder.status as OrderStatus;
  const now = new Date();

  const validation = validateOrderTransition({
    currentStatus,
    nextStatus,
    actorRole,
    reason,
    deliveredAt: currentOrder.deliveredAt ?? null,
    now,
  });

  if (!validation.valid) {
    throw new OrderTransitionError(validation.statusCode, validation.message);
  }

  const cleanedNote = reason?.trim() || `Status updated to ${nextStatus}`;

  const updatedDoc = await Order.findOneAndUpdate(
    { _id: orderId, status: currentStatus },
    {
      $set: {
        status: nextStatus,
        ...(nextStatus === "DELIVERED" ? { deliveredAt: now } : {}),
      },
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: actorId,
          changedByName: actorName ?? actorRole,
          role: actorRole,
          note: cleanedNote,
          changedAt: now,
        },
      },
    },
    { returnDocument: "after" },
  ).lean();

  if (!updatedDoc) {
    throw new OrderTransitionError(
      409,
      "Order status changed concurrently. Please refresh and try again.",
    );
  }

  if (STOCK_RESTORING_STATUSES.includes(nextStatus)) {
    for (const item of updatedDoc.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }

  if (nextStatus === "DELIVERED") {
    const existingSale = await RevenueEntry.findOne({
      order: updatedDoc._id,
      type: "SALE",
    });
    if (!existingSale) {
      await RevenueEntry.create({
        order: updatedDoc._id,
        amount: updatedDoc.total,
        type: "SALE",
        date: now,
        note: `Sale delivered for ${updatedDoc.orderNumber}`,
      });
    }
  } else if (nextStatus === "RETURNED") {
    const existingRefund = await RevenueEntry.findOne({
      order: updatedDoc._id,
      type: "REFUND",
    });
    if (!existingRefund) {
      await RevenueEntry.create({
        order: updatedDoc._id,
        amount: -updatedDoc.total,
        type: "REFUND",
        date: now,
        note: `Refund approved for ${updatedDoc.orderNumber}: ${cleanedNote}`,
      });
    }
  }

  return serializeOrder(updatedDoc as unknown as Record<string, unknown>);
}
