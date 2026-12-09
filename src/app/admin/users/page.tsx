import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/lib/date-ranges";
import { getAdminUsers } from "@/lib/services/admin.service";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const { search: rawSearch, page: rawPage } = await searchParams;
  const search = (rawSearch ?? "").trim();
  const requestedPage = Math.max(1, Number(rawPage) || 1);

  const { users, total, page, totalPages } = await getAdminUsers({
    search: search || undefined,
    page: requestedPage,
    limit: 20,
  });

  function buildUrl(nextPage: number) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `/admin/users?${qs}` : "/admin/users";
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Users</h2>
          <p className="text-sm text-stone-500">
            {total} registered account{total === 1 ? "" : "s"}
          </p>
        </div>

        <form
          action="/admin/users"
          method="GET"
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search name or email..."
            className="w-64 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-medium text-white hover:bg-orange-800 cursor-pointer"
          >
            Search
          </button>
          {search ? (
            <Link
              href="/admin/users"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-700 hover:bg-stone-100"
            >
              Clear
            </Link>
          ) : null}
        </form>
      </div>

      <Card className="overflow-x-auto p-0">
        {users.length === 0 ? (
          <p className="p-6 text-center text-sm text-stone-500">
            No users found.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Orders</th>
                <th className="px-4 py-3 text-right">Total Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-stone-50">
                  <td className="px-4 py-3 font-medium text-stone-900">
                    {user.name}
                  </td>
                  <td className="px-4 py-3 text-stone-600">{user.email}</td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        user.role === "ADMIN"
                          ? "border-orange-200 bg-orange-50 text-orange-800"
                          : "border-stone-200 bg-stone-100 text-stone-700"
                      }
                    >
                      {user.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-stone-900">
                    {user.orderCount}
                  </td>
                  <td className="px-4 py-3 text-right text-stone-700">
                    {formatCurrency(user.totalSpent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between text-sm">
          <span className="text-stone-500">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link
                href={buildUrl(page - 1)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-stone-700 hover:bg-stone-100"
              >
                Previous
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link
                href={buildUrl(page + 1)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-stone-700 hover:bg-stone-100"
              >
                Next
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
