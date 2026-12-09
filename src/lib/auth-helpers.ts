import { redirect, unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import type { SessionUser } from "@/types/user";

export type { SessionUser };

export async function getCurrentUser(): Promise<SessionUser | null> {
  if (!process.env.AUTH_SECRET && !process.env.NEXTAUTH_SECRET) {
    return null;
  }

  try {
    const session = await auth();
    if (!session?.user) {
      return null;
    }
    return {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      image: session.user.image,
      role: session.user.role ?? "USER",
    };
  } catch (err) {
    unstable_rethrow(err);
    console.warn("Auth session check skipped:", err instanceof Error ? err.message : err);
    return null;
  }
}

export async function requireUser(callbackUrl?: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    const loginPath = callbackUrl
      ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "/login";
    redirect(loginPath);
  }
  return user;
}

export async function requireAdmin(callbackUrl = "/admin"): Promise<SessionUser> {
  const user = await requireUser(callbackUrl);
  if (user.role !== "ADMIN") {
    redirect("/");
  }
  return user;
}

export async function requireUserApi(): Promise<
  | { user: SessionUser; errorResponse: null }
  | { user: null; errorResponse: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 },
      ),
    };
  }
  return { user, errorResponse: null };
}

export async function requireAdminApi(): Promise<
  | { user: SessionUser; errorResponse: null }
  | { user: null; errorResponse: NextResponse }
> {
  const authResult = await requireUserApi();
  if (authResult.errorResponse) {
    return authResult;
  }
  if (authResult.user.role !== "ADMIN") {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { success: false, message: "Admin access required" },
        { status: 403 },
      ),
    };
  }
  return authResult;
}

export async function requireAdminAction(): Promise<
  | { user: SessionUser; statusCode: null; message: null }
  | { user: null; statusCode: 401 | 403; message: string }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      statusCode: 401,
      message: "Authentication required",
    };
  }
  if (user.role !== "ADMIN") {
    return {
      user: null,
      statusCode: 403,
      message: "Forbidden: Admin access required",
    };
  }
  return { user, statusCode: null, message: null };
}
