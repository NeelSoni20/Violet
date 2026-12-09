import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireAdminApi } from "@/lib/auth-helpers";
import { revalidateProductCatalog } from "@/lib/revalidation";
import { createProduct, getProducts } from "@/lib/services/product.service";
import { productInputSchema } from "@/lib/validations/product.schema";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const isActiveParam = searchParams.get("isActive");
    const isFeaturedParam = searchParams.get("isFeatured");
    const user = await getCurrentUser();
    const isAdmin = user?.role === "ADMIN";
    const resolvedIsActive = isAdmin
      ? isActiveParam !== null
        ? isActiveParam === "true"
        : undefined
      : true;
    const category = searchParams.get("category") ?? undefined;
    const subcategory = searchParams.get("subcategory") ?? undefined;
    const brand = searchParams.get("brand") ?? undefined;
    const search = searchParams.get("search") ?? undefined;
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") as
      | "newest"
      | "price-asc"
      | "price-desc"
      | "rating"
      | null;
    const limit = Math.max(1, Number(searchParams.get("limit")) || 12);
    const skip = Math.max(0, Number(searchParams.get("skip")) || 0);

    const result = await getProducts({
      isActive: resolvedIsActive,
      isFeatured:
        isFeaturedParam !== null ? isFeaturedParam === "true" : undefined,
      category,
      subcategory,
      brand,
      search,
      minPrice: minPriceParam ? Number(minPriceParam) : undefined,
      maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
      sort: sort ?? "newest",
      limit,
      skip,
    });

    return NextResponse.json({
      success: true,
      total: result.total,
      limit: result.limit,
      skip: result.skip,
      data: result.items,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to fetch products",
      },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireAdminApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const body = await req.json();
    const parsed = productInputSchema.safeParse(body);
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

    const product = await createProduct(parsed.data);
    revalidateProductCatalog(product._id);
    return NextResponse.json(
      { success: true, data: product },
      { status: 201 },
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to create product",
      },
      { status: 500 },
    );
  }
}
