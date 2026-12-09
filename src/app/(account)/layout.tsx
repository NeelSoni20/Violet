import { headers } from "next/headers";
import { AccountSidebarNav } from "@/components/orders/AccountSidebarNav";
import { SignOutButton } from "@/components/store/SignOutButton";
import { requireUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerList = await headers();
  const callbackUrl = headerList.get("x-pathname") || "/orders";
  const user = await requireUser(callbackUrl);
  const displayName = user.name || user.email || "Customer";

  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <aside className="h-fit w-full shrink-0 space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-xs md:w-64">
        <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-700 text-sm font-bold text-white">
            {displayName.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-stone-900">
              {user.name || "Customer"}
            </p>
            <p className="truncate text-xs text-stone-500">{user.email}</p>
          </div>
        </div>

        <AccountSidebarNav />

        <div className="border-t border-stone-100 pt-3">
          <SignOutButton className="w-full rounded-lg border border-stone-200 px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer" />
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
