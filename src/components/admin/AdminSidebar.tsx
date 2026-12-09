import Link from "next/link";
import { AdminSidebarNav } from "./AdminSidebarNav";

export function AdminSidebar() {
  const storeName =
    process.env.NEXT_PUBLIC_STORE_NAME || process.env.STORE_NAME || "Violet";

  return (
    <aside className="w-full shrink-0 bg-[#141210] text-stone-100 md:w-64 md:min-h-screen">
      <div className="flex items-center justify-between border-b border-stone-800 px-5 py-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-600 to-amber-600 text-sm font-bold text-white">
            {storeName.charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="font-display text-sm font-bold tracking-tight text-white">
              {storeName} Admin
            </p>
            <p className="text-[11px] text-stone-400">Operations Console</p>
          </div>
        </Link>
      </div>

      <div className="p-4">
        <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-wider text-stone-500 md:block">
          Management
        </p>
        <AdminSidebarNav />
      </div>
    </aside>
  );
}
