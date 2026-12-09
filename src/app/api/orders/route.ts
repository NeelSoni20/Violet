import { NextRequest, NextResponse } from "next/server";
import { requireUserApi } from "@/lib/auth-helpers";
import {
  revalidateOrderRoutes,
  revalidateProductCatalog,
} from "@/lib/revalidation";
import {
  createOrder,
  getAllOrders,
  getOrdersByUserId,
} from "@/lib/services/order.service";
import { createOrderSchema } from "@/lib/validations/order.schema";

export async function GET() {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const orders =
      authResult.user.role === "ADMIN"
        ? await getAllOrders()
        : await getOrdersByUserId(authResult.user.id);

    return NextResponse.json({ success: true, data: orders });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to fetch orders",
      },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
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

    const order = await createOrder(authResult.user.id, parsed.data);
    revalidateOrderRoutes(order._id);
    revalidateProductCatalog();
    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to create order",
      },
      { status: 400 },
    );
  }
}
