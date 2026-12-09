import { Suspense } from "react";
import { AdminDashboardContent } from "@/components/admin/AdminDashboardContent";

export const dynamic = "force-dynamic";

function AdminStatsSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-24 rounded-xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
      <div className="h-40 rounded-xl border border-slate-200 bg-white p-5" />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminStatsSkeleton />}>
      <AdminDashboardContent />
    </Suspense>
  );
}
