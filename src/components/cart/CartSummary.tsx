"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/date-ranges";

export function CartSummary({
  subtotal,
  showCheckout = true,
}: {
  subtotal: number;
  showCheckout?: boolean;
}) {
  const { status } = useSession();
  const shipping = subtotal === 0 || subtotal >= 100 ? 0 : 9.99;
  const total = Number((subtotal + shipping).toFixed(2));
  const checkoutHref =
    status === "authenticated" ? "/checkout" : "/login?callbackUrl=/checkout";

  return (
    <Card className="space-y-3">
      <h2 className="text-lg font-semibold text-stone-900">Order Summary</h2>
      <div className="space-y-1.5 text-sm text-stone-700">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Shipping Fee</span>
          <span>{shipping === 0 ? "Free" : formatCurrency(shipping)}</span>
        </div>
        {subtotal > 0 && subtotal < 100 ? (
          <p className="text-xs text-stone-500">
            Add {formatCurrency(100 - subtotal)} more for free shipping
          </p>
        ) : null}
        <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold text-stone-900">
          <span>Total</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </div>

      {showCheckout && subtotal > 0 ? (
        <Link
          href={checkoutHref}
          className="block w-full rounded-lg bg-orange-700 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-orange-800 transition-colors"
        >
          Proceed to Checkout
        </Link>
      ) : null}
    </Card>
  );
}
