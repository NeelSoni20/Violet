"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useForm } from "react-hook-form";
import { createOrderAction } from "@/actions/order.actions";
import { CartSummary } from "@/components/cart/CartSummary";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { formatCurrency } from "@/lib/date-ranges";
import { useCartStore } from "@/lib/stores/cart.store";
import {
  checkoutFormSchema,
  type CheckoutFormInput,
} from "@/lib/validations/order.schema";
import type { CartItemType } from "@/types/cart";

const emptySubscribe = () => () => {};

export function CheckoutForm({
  initialItems = [],
}: {
  initialItems?: CartItemType[];
}) {
  const router = useRouter();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const hasHydrated = useCartStore((state) => state._hasHydrated);
  const storeItems = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const items =
    mounted && hasHydrated && storeItems.length > 0 ? storeItems : initialItems;
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormInput>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  async function onSubmit(values: CheckoutFormInput) {
    setServerError("");

    const result = await createOrderAction({
      shippingAddress: values,
      paymentMethod: "COD",
    });

    if (!result.success || !result.data?.orderId) {
      setServerError(result.message || "Could not place order");
      return;
    }

    clearCart();
    router.push(`/orders/${result.data.orderId}/success`);
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <h2 className="text-lg font-semibold text-stone-900">
            Shipping Details
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              placeholder="Jane Doe"
              error={errors.fullName?.message}
              {...register("fullName")}
            />
            <Input
              label="Phone"
              placeholder="+1 555 010 9988"
              error={errors.phone?.message}
              {...register("phone")}
            />
          </div>

          <Input
            label="Address Line"
            placeholder="123 Main Street, Apt 4B"
            error={errors.addressLine?.message}
            {...register("addressLine")}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="City"
              placeholder="Austin"
              error={errors.city?.message}
              {...register("city")}
            />
            <Input
              label="State"
              placeholder="TX"
              error={errors.state?.message}
              {...register("state")}
            />
            <Input
              label="Pincode"
              placeholder="78701"
              error={errors.pincode?.message}
              {...register("pincode")}
            />
          </div>

          <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 text-sm">
            <p className="font-medium text-stone-900">
              Payment Method: Cash on Delivery (COD)
            </p>
            <p className="mt-0.5 text-xs text-stone-500">
              Pay in cash when your order arrives at your doorstep.
            </p>
          </div>

          {serverError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {serverError}
            </div>
          ) : null}

          <Button type="submit" disabled={isSubmitting || items.length === 0}>
            {isSubmitting ? "Placing Order..." : "Place Order"}
          </Button>
        </form>
      </Card>

      <div className="space-y-4">
        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-stone-900">
            Items ({items.length})
          </h2>
          {items.length === 0 ? (
            <p className="text-sm text-stone-500">Your cart is empty.</p>
          ) : (
            <div className="divide-y divide-stone-100 text-sm">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variant ?? "default"}`}
                  className="flex items-start justify-between gap-2 py-2"
                >
                  <div>
                    <p className="font-medium text-stone-900">{item.name}</p>
                    <p className="text-xs text-stone-500">
                      {item.variant ? `${item.variant} • ` : ""}Qty:{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium text-stone-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <CartSummary subtotal={subtotal} showCheckout={false} />
      </div>
    </div>
  );
}
