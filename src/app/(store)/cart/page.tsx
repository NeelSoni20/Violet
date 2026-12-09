import { CartView } from "@/components/cart/CartView";

export default function CartPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
      <CartView />
    </div>
  );
}
