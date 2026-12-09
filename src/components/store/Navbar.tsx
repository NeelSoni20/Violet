import Link from "next/link";
import { CartBadge } from "./CartBadge";
import { MobileMenu } from "./MobileMenu";
import { NavLinks, type NavLinkItem } from "./NavLinks";
import { UserDropdown } from "./UserDropdown";

const primaryLinks: NavLinkItem[] = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
];

export default function Navbar({ storeName = "Violet" }: { storeName?: string }) {
  return (
    <header className="sticky top-0 z-40">
      <div className="bg-[#141210] px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-[#ede5d9]">
        <span>Free express shipping over $100</span>
        <span className="mx-2 text-orange-400">•</span>
        <span>Pay Cash on Delivery</span>
        <span className="mx-2 text-orange-400">•</span>
        <span>7-Day Hassle-Free Returns</span>
      </div>

      <div className="border-b border-[#e4dacc] bg-[#faf7f2]/95 backdrop-blur-md">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#141210]"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-600 to-amber-600 text-sm font-bold text-white shadow-xs">
              {storeName.charAt(0).toUpperCase()}
            </span>
            <span className="font-display text-xl tracking-tight">
              {storeName}
            </span>
          </Link>

          <NavLinks links={primaryLinks} />

          <div className="hidden items-center gap-2.5 md:flex">
            <CartBadge />
            <UserDropdown />
          </div>

          <MobileMenu links={primaryLinks} />
        </div>
      </div>
    </header>
  );
}
