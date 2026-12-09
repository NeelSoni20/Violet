"use client";

import { SessionProvider } from "next-auth/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CartSyncProvider } from "@/components/cart/CartSyncProvider";

export function StoreShell({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <SessionProvider>
      <CartSyncProvider />
      {isAdminRoute ? (
        <div className="min-h-screen">{children}</div>
      ) : (
        <div className="flex min-h-screen flex-col">
          {header}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>
          {footer}
        </div>
      )}
    </SessionProvider>
  );
}
