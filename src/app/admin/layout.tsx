import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requireUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/admin");

  if (user.role !== "ADMIN") {
    return (
      <div className="mx-auto my-12 max-w-lg rounded-xl border border-red-200 bg-white p-8 text-center shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
          403 • Access Denied
        </p>
        <h1 className="mt-2 text-2xl font-bold text-stone-900">
          Admin Access Required
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          You are signed in as{" "}
          <span className="font-medium text-stone-800">{user.email}</span>, which
          does not have administrator privileges.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800"
          >
            Back to Store
          </Link>
          <Link
            href="/orders"
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 text-slate-900 md:flex-row">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader user={user} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
