import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireUserApi } from "@/lib/auth-helpers";
import { connectDB, hasValidMongoUri } from "@/lib/mongodb";
import Product from "@/models/Product";
import User from "@/models/User";

export async function GET() {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  if (!hasValidMongoUri()) {
    return NextResponse.json({ success: true, data: [] });
  }

  try {
    await connectDB();
    const user = await User.findById(authResult.user.id).lean();
    const ids = (user?.wishlist ?? []).map((id) => String(id));
    return NextResponse.json({ success: true, data: ids });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message:
          err instanceof Error ? err.message : "Failed to load wishlist",
      },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  if (!hasValidMongoUri()) {
    return NextResponse.json({ success: true, data: [] });
  }

  try {
    await connectDB();
    const body = (await req.json()) as { productIds?: string[] };
    const incoming = Array.isArray(body.productIds) ? body.productIds : [];

    const user = await User.findById(authResult.user.id);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    const existing = (user.wishlist ?? []).map((id) => String(id));
    const combined = Array.from(new Set([...existing, ...incoming]));

    const validObjectIds: mongoose.Types.ObjectId[] = [];
    for (const rawId of combined) {
      if (mongoose.Types.ObjectId.isValid(rawId)) {
        const exists = await Product.exists({ _id: rawId, isActive: true });
        if (exists) validObjectIds.push(new mongoose.Types.ObjectId(rawId));
      } else if (/^\d+$/.test(rawId)) {
        const doc = await Product.findOne({
          id: Number(rawId),
          isActive: true,
        }).lean();
        if (doc) validObjectIds.push(doc._id);
      }
    }

    user.wishlist = validObjectIds;
    await user.save();

    return NextResponse.json({
      success: true,
      data: validObjectIds.map((id) => id.toString()),
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message:
          err instanceof Error ? err.message : "Failed to sync wishlist",
      },
      { status: 500 },
    );
  }
}
