import Link from "next/link";
import { createProductAction } from "@/actions/product.actions";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default function AdminNewProductPage() {
  return (
    <div className="space-y-4">
      <Link
        href="/admin/products"
        className="text-sm text-orange-700 hover:underline"
      >
        ← Back to Products
      </Link>
      <h2 className="text-xl font-bold text-stone-900">Create Product</h2>
      <ProductForm submitAction={createProductAction} />
    </div>
  );
}
