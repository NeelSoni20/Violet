"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function AccountError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4 rounded-xl border border-red-200 bg-red-50 p-6">
      <h2 className="text-lg font-semibold text-red-900">
        Unable to load account section
      </h2>
      <p className="text-sm text-red-700">
        {error.message || "Something went wrong while loading your account."}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={reset}>
          Retry
        </Button>
        <Link
          href="/orders"
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
        >
          Back to Orders
        </Link>
      </div>
    </div>
  );
}
