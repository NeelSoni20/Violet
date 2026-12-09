import Link from "next/link";

export default function Footer({
  storeName = "Violet",
}: {
  storeName?: string;
}) {
  return (
    <footer className="border-t border-stone-800 bg-[#141210] text-[#cfc5b7]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-orange-600 to-amber-600 text-xs font-bold text-white">
                {storeName.charAt(0).toUpperCase()}
              </span>
              <span className="font-display text-lg font-bold text-white">
                {storeName}
              </span>
            </div>
            <p className="max-w-sm text-xs text-stone-400">
              Curated workspace essentials, modern lighting, and everyday gear
              backed by straightforward Cash on Delivery fulfillment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <Link href="/products" className="hover:text-orange-400 transition-colors">
              Shop
            </Link>
            <Link href="/categories" className="hover:text-orange-400 transition-colors">
              Categories
            </Link>
            <Link href="/about" className="hover:text-orange-400 transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-orange-400 transition-colors">
              Contact
            </Link>
            <Link href="/terms" className="hover:text-orange-400 transition-colors">
              Terms
            </Link>
          </div>
        </div>

        <div className="border-t border-stone-800/80 pt-5 text-xs text-stone-500">
          © {new Date().getFullYear()} {storeName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
