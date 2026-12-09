import { NextRequest, NextResponse } from "next/server";
import { requireUserApi } from "@/lib/auth-helpers";
import { hasValidMongoUri } from "@/lib/mongodb";
import {
  addItemToCart,
  clearUserCart,
  getCartByUserId,
  mergeCartItems,
  removeCartItem,
  updateCartItemQuantity,
} from "@/lib/services/cart.service";
import {
  addToCartSchema,
  mergeCartSchema,
  updateCartItemSchema,
} from "@/lib/validations/cart.schema";

export async function GET() {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  if (!hasValidMongoUri()) {
    return NextResponse.json({
      success: true,
      data: { userId: authResult.user.id, items: [] },
    });
  }

  try {
    const cart = await getCartByUserId(authResult.user.id);
    return NextResponse.json({ success: true, data: cart });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to load cart",
      },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  if (!hasValidMongoUri()) {
    return NextResponse.json(
      { success: false, message: "Database is not configured" },
      { status: 503 },
    );
  }

  try {
    const body = await req.json();
    const parsed = mergeCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const cart = await mergeCartItems(authResult.user.id, parsed.data.items);
    return NextResponse.json({ success: true, data: cart });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to merge cart",
      },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  if (!hasValidMongoUri()) {
    return NextResponse.json(
      { success: false, message: "Database is not configured" },
      { status: 503 },
    );
  }

  try {
    const body = await req.json();
    const parsed = addToCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const cart = await addItemToCart(
      authResult.user.id,
      parsed.data.productId,
      parsed.data.quantity,
      parsed.data.variant,
    );
    return NextResponse.json({ success: true, data: cart });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to update cart",
      },
      { status: 400 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  if (!hasValidMongoUri()) {
    return NextResponse.json(
      { success: false, message: "Database is not configured" },
      { status: 503 },
    );
  }

  try {
    const body = await req.json();
    const parsed = updateCartItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const cart = await updateCartItemQuantity(
      authResult.user.id,
      parsed.data.productId,
      parsed.data.quantity,
      parsed.data.variant,
    );
    return NextResponse.json({ success: true, data: cart });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to update cart",
      },
      { status: 400 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  if (!hasValidMongoUri()) {
    return NextResponse.json({
      success: true,
      data: { userId: authResult.user.id, items: [] },
    });
  }

  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    const variant = searchParams.get("variant") ?? "";

    if (productId) {
      const cart = await removeCartItem(authResult.user.id, productId, variant);
      return NextResponse.json({ success: true, data: cart });
    }

    await clearUserCart(authResult.user.id);
    return NextResponse.json({
      success: true,
      data: { userId: authResult.user.id, items: [] },
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to update cart",
      },
      { status: 500 },
    );
  }
}
