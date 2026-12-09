import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { requireUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser("/profile");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Profile</h1>

      <Card className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
              Name
            </p>
            <p className="mt-1 text-sm font-semibold text-stone-900">
              {user.name || "Not provided"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
              Email
            </p>
            <p className="mt-1 text-sm font-semibold text-stone-900">
              {user.email}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
              Account Role
            </p>
            <p className="mt-1 inline-flex rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-800">
              {user.role}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
              User ID
            </p>
            <p className="mt-1 truncate text-xs font-mono text-stone-600">
              {user.id}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-stone-900">Order History</p>
            <p className="text-xs text-stone-500">
              Track shipments and past orders
            </p>
          </div>
          <Link
            href="/orders"
            className="text-sm font-medium text-orange-700 hover:underline"
          >
            View →
          </Link>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-stone-900">Saved Wishlist</p>
            <p className="text-xs text-stone-500">
              Review items you saved for later
            </p>
          </div>
          <Link
            href="/wishlist"
            className="text-sm font-medium text-orange-700 hover:underline"
          >
            View →
          </Link>
        </Card>
      </div>
    </div>
  );
}
