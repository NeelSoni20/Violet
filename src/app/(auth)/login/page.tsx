"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { loginAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { syncAccountStoresForUser } from "@/lib/stores/account-sync";

function getSafeCallbackUrl(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

function CallbackUrlInput() {
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));
  return <input type="hidden" name="callbackUrl" value={callbackUrl} />;
}

export default function LoginPage() {
  const router = useRouter();
  const { update } = useSession();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const formData = new FormData(e.currentTarget);
      const callbackUrl = getSafeCallbackUrl(
        String(formData.get("callbackUrl") ?? "/"),
      );
      const result = await loginAction(formData);
      if (!result.success) {
        setError(result.message || "Invalid email or password");
        return;
      }
      const nextSession = await update();
      let uid = nextSession?.user?.id;
      if (!uid) {
        const sessionRes = await fetch("/api/auth/session", {
          cache: "no-store",
        });
        if (sessionRes.ok) {
          const sessionJson = await sessionRes.json();
          uid = sessionJson?.user?.id;
        }
      }
      if (uid) {
        await syncAccountStoresForUser(uid);
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Failed to sign in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Sign In</h1>
        <p className="mt-1 text-sm text-stone-600">
          Access your orders, wishlist, and checkout.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Suspense fallback={<input type="hidden" name="callbackUrl" value="/" />}>
          <CallbackUrlInput />
        </Suspense>

        <Input
          label="Email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          required
          placeholder="Password"
        />

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <Button type="submit" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <p className="text-sm text-stone-600">
        Need an account?{" "}
        <Link href="/register" className="text-orange-700 hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}
