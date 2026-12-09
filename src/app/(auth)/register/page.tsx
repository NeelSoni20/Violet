"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { registerUserAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const formData = new FormData(e.currentTarget);
      const result = await registerUserAction(formData);
      if (!result.success) {
        setError(result.message || "Could not create account");
        return;
      }
      router.push("/login");
    } catch {
      setError("Failed to register account");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
        <p className="mt-1 text-sm text-gray-600">
          Register a new customer account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Name"
          name="name"
          type="text"
          required
          placeholder="Full Name"
        />
        <Input
          label="Username"
          name="username"
          type="text"
          placeholder="Username (optional)"
        />
        <Input
          label="Email"
          name="email"
          type="email"
          required
          placeholder="Email"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          required
          placeholder="Create Password"
        />

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <Button type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Register"}
        </Button>
      </form>

      <p className="text-sm text-gray-600">
        Already have an account?{" "}
        <Link href="/login" className="text-orange-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
