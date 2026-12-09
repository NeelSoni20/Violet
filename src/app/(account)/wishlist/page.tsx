import { WishlistView } from "@/components/store/WishlistView";
import { requireUser } from "@/lib/auth-helpers";
import { getCachedActiveProducts } from "@/lib/services/product.service";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  await requireUser("/wishlist");
  const { items } = await getCachedActiveProducts();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Wishlist</h1>
      <WishlistView products={items} />
    </div>
  );
}
