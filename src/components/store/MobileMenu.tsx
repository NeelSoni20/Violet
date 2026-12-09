"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SignOutButton } from "./SignOutButton";
import { CartBadge } from "./CartBadge";
import { isNavLinkActive, type NavLinkItem } from "./NavLinks";

export function MobileMenu({ links }: { links: NavLinkItem[] }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = session?.user;
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <div className="flex items-center gap-2">
        <CartBadge compact />
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open ? (
        <div className="absolute left-0 right-0 top-full border-b border-stone-200 bg-white px-4 py-3 shadow-md z-50">
          <nav aria-label="Mobile navigation" className="flex flex-wrap gap-2">
            {links.map((link) => {
              const active = isNavLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-3 py-1.5 text-sm ${
                    active
                      ? "bg-orange-50 font-semibold text-orange-800"
                      : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {user ? (
              <>
                <Link
                  href="/orders"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
                >
                  My Orders
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
                >
                  Profile
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
                >
                  Wishlist
                </Link>
                {user.role === "ADMIN" ? (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
                  >
                    Admin Panel
                  </Link>
                ) : null}
                <SignOutButton className="rounded-lg border border-stone-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50" />
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-orange-700 px-3 py-1.5 text-sm font-medium text-white"
                >
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
