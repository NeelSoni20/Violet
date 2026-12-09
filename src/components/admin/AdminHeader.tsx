import Link from "next/link";
import { SignOutButton } from "@/components/store/SignOutButton";
import type { SessionUser } from "@/types/user";

export function AdminHeader({ user }: { user: SessionUser }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e4dacc] bg-white px-6 py-4">
      <div className="flex items-center gap-3">
        <h1 className="font-display text-lg font-bold tracking-tight text-[#141210]">
          Admin Dashboard
        </h1>
        <span className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
          ADMIN
        </span>
      </div>

      <div className="flex items-center gap-4 text-sm">
        <span className="hidden text-[#5c554c] sm:inline">
          {user.name || user.email}
        </span>
        <Link
          href="/"
          className="rounded-xl border border-[#d9cfc1] px-3 py-1.5 text-xs font-medium text-[#141210] hover:bg-[#fbf8f3]"
        >
          ← Storefront
        </Link>
        <SignOutButton className="rounded-xl bg-[#141210] px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800 cursor-pointer" />
      </div>
    </header>
  );
}
