import { CheckoutForm } from "@/components/orders/CheckoutForm";
import { requireUser } from "@/lib/auth-helpers";
import { hasValidMongoUri } from "@/lib/mongodb";
import { getCartByUserId } from "@/lib/services/cart.service";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const cart = hasValidMongoUri()
    ? await getCartByUserId(user.id)
    : { userId: user.id, items: [] };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Checkout</h1>
      <CheckoutForm initialItems={cart.items} />
    </div>
  );
}
