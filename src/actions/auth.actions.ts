"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { connectDB, hasValidMongoUri } from "@/lib/mongodb";
import { loginSchema, registerSchema } from "@/lib/validations/auth.schema";
import User from "@/models/User";

export type ActionResult<T = unknown> = {
  success: boolean;
  statusCode?: number;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
};

export async function registerUserAction(
  formData: FormData,
): Promise<ActionResult> {
  const raw = {
    name: String(formData.get("name") ?? formData.get("username") ?? ""),
    username: String(formData.get("username") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!hasValidMongoUri()) {
    return {
      success: false,
      message: "Database is not configured. Set MONGODB_URI or DB_URL in .env.local.",
    };
  }

  await connectDB();

  const email = parsed.data.email.toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    return {
      success: false,
      message: "An account with this email already exists",
    };
  }

  const hashedPassword = await bcrypt.hash(parsed.data.password, 10);
  const user = await User.create({
    name: parsed.data.name,
    username: parsed.data.username || undefined,
    email,
    password: hashedPassword,
    role: "USER",
  });

  return {
    success: true,
    message: "Account created successfully",
    data: { id: user._id.toString(), email: user.email },
  };
}

export async function loginAction(formData: FormData): Promise<ActionResult> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid credentials format",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!hasValidMongoUri()) {
    return {
      success: false,
      message: "Database is not configured. Set MONGODB_URI or DB_URL in .env.local.",
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    return { success: true, message: "Signed in successfully" };
  } catch (err) {
    if (err instanceof AuthError) {
      return { success: false, message: "Invalid email or password" };
    }
    return {
      success: false,
      message:
        err instanceof Error
          ? err.message
          : "Authentication configuration error",
    };
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
