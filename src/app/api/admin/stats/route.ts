import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-helpers";
import { getAdminStats } from "@/lib/services/admin.service";

export async function GET(req: NextRequest) {
  const authResult = await requireAdminApi();
  if (authResult.errorResponse) return authResult.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const preset = searchParams.get("preset") ?? "30d";
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    const stats = await getAdminStats(preset, start, end);
    return NextResponse.json({ success: true, data: stats });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message:
          err instanceof Error ? err.message : "Failed to load admin stats",
      },
      { status: 500 },
    );
  }
}
