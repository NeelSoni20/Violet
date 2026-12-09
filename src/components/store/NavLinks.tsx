"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavLinkItem = {
  href: string;
  label: string;
};

export function isNavLinkActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ links }: { links: NavLinkItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
      {links.map((link) => {
        const active = isNavLinkActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-xl px-3 py-1.5 text-sm transition-colors ${active
                ? "bg-orange-50 font-semibold text-orange-800"
                : "font-medium text-[#5c554c] hover:bg-[#ede5d9] hover:text-[#141210]"
              }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
