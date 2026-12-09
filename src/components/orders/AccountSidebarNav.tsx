"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const accountLinks = [
  { href: "/orders", label: "My Orders" },
  { href: "/profile", label: "Profile" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/checkout", label: "Checkout" },
];

export function AccountSidebarNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Account navigation" className="flex flex-col gap-1">
      {accountLinks.map((link) => {
        const active =
          pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-sm transition-colors ${
              active
                ? "bg-orange-50 font-semibold text-orange-800"
                : "font-medium text-stone-700 hover:bg-stone-100"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
