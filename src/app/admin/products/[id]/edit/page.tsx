import Link from "next/link";
import { notFound } from "next/navigation";
import { updateProductAction } from "@/actions/product.actions";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";
import { ProductForm } from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const targetId = product._id || id;
  const boundUpdateProductAction = updateProductAction.bind(null, targetId);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/products"
            className="text-sm text-orange-700 hover:underline"
          >
            ← Back to Products
          </Link>
          <h2 className="mt-1 text-xl font-bold text-stone-900">
            Edit Product: {product.name}
          </h2>
        </div>

        <DeleteProductButton productId={targetId} productName={product.name} />
      </div>

      <ProductForm
        product={product}
        submitAction={boundUpdateProductAction}
      />
    </div>
  );
}
