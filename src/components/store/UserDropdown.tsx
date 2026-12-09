"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SignOutButton } from "./SignOutButton";

export function UserDropdown() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const user = session?.user;
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  if (status === "loading") {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-orange-700 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-orange-800 transition-colors"
        >
          Register
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            pathname === "/login"
              ? "bg-orange-50 text-orange-800"
              : "text-stone-700 hover:bg-stone-100"
          }`}
        >
          Login
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-orange-700 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-orange-800 transition-colors"
        >
          Register
        </Link>
      </div>
    );
  }

  const displayName = user.name || user.email || "Account";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 hover:bg-stone-100 cursor-pointer"
      >
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-orange-700 text-xs font-semibold text-white">
          {displayName.charAt(0).toUpperCase()}
        </span>
        <span className="max-w-28 truncate">{displayName}</span>
        <span className="text-xs text-stone-400">▾</span>
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-52 rounded-xl border border-stone-200 bg-white p-1.5 shadow-lg z-50"
        >
          <div className="border-b border-stone-100 px-3 py-2">
            <p className="truncate text-xs font-semibold text-stone-900">
              {user.name || "Customer"}
            </p>
            <p className="truncate text-xs text-stone-500">{user.email}</p>
          </div>

          <div className="py-1">
            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
            >
              My Orders
            </Link>
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
            >
              Profile
            </Link>
            <Link
              href="/wishlist"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
            >
              Wishlist
            </Link>
            {user.role === "ADMIN" ? (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-1.5 text-sm font-medium text-orange-700 hover:bg-orange-50"
              >
                Admin Panel
              </Link>
            ) : null}
          </div>

          <div className="border-t border-stone-100 pt-1">
            <SignOutButton className="w-full rounded-lg px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50 cursor-pointer" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
