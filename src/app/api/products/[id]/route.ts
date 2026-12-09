import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireAdminApi } from "@/lib/auth-helpers";
import { revalidateProductCatalog } from "@/lib/revalidation";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";
import { productUpdateSchema } from "@/lib/validations/product.schema";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const [product, user] = await Promise.all([
      getProductById(id),
      getCurrentUser(),
    ]);
    if (!product || (!product.isActive && user?.role !== "ADMIN")) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: product });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to fetch product",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const authResult = await requireAdminApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = productUpdateSchema.safeParse(body);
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

    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 },
      );
    }

    revalidateProductCatalog(id);
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to update product",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const authResult = await requireAdminApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const { id } = await context.params;
    const result = await deleteProduct(id);
    if (!result.deleted) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 },
      );
    }
    revalidateProductCatalog(id);
    return NextResponse.json({
      success: true,
      mode: result.mode,
      message:
        result.mode === "soft"
          ? "Product archived (has existing orders)"
          : "Product permanently deleted",
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to delete product",
      },
      { status: 500 },
    );
  }
}
