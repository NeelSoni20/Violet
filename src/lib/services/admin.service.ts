import {
  getCalendarDayKey,
  getDashboardDateRanges,
  resolveDateRange,
} from "@/lib/date-ranges";
import { connectDB, hasValidMongoUri } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";
import { ORDER_STATUS_LIST, type OrderStatus, type OrderType } from "@/types/order";

export type LowStockProductSummary = {
  _id: string;
  name: string;
  slug: string;
  stock: number;
  price: number;
  category: string;
  image: string;
};

export type DailyRevenuePoint = {
  date: string;
  revenue: number;
};

export type TopSellingProductSummary = {
  productId: string;
  name: string;
  unitsSold: number;
  revenue: number;
};

export type AdminUserRow = {
  _id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
  orderCount: number;
  totalSpent: number;
};

export type AdminStats = {
  range: {
    preset: string;
    start: string;
    end: string;
  };
  totals: {
    revenue: number;
    orders: number;
    products: number;
    users: number;
  };
  orderCounts: {
    total: number;
    pending: number;
    inProgress: number;
    delivered: number;
    cancelledRejected: number;
    returnRequested: number;
    returned: number;
    returnRejected: number;
    byStatus: Record<OrderStatus, number>;
  };
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    total: number;
    dailyLast7Days: DailyRevenuePoint[];
  };
  lowStockProducts: LowStockProductSummary[];
  topProducts: TopSellingProductSummary[];
  recentOrders: OrderType[];
};

function createEmptyStatusCounts(): Record<OrderStatus, number> {
  return ORDER_STATUS_LIST.reduce(
    (acc, status) => {
      acc[status] = 0;
      return acc;
    },
    {} as Record<OrderStatus, number>,
  );
}

function buildLast7DaySeries(
  now: Date,
  timeZone: string,
  aggRows: Array<{ _id: string; revenue: number }>,
): DailyRevenuePoint[] {
  const rowMap = new Map(aggRows.map((r) => [r._id, r.revenue]));
  const points: DailyRevenuePoint[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const dayDate = new Date(now.getTime() - offset * 24 * 60 * 60 * 1000);
    const key = getCalendarDayKey(dayDate, timeZone);
    points.push({
      date: key,
      revenue: Number((rowMap.get(key) ?? 0).toFixed(2)),
    });
  }

  return points;
}

export async function getAdminStats(
  preset = "30d",
  customStart?: string | null,
  customEnd?: string | null,
): Promise<AdminStats> {
  const range = resolveDateRange(preset, customStart, customEnd);
  const ranges = getDashboardDateRanges();
  const emptyStatusCounts = createEmptyStatusCounts();

  if (!hasValidMongoUri()) {
    return {
      range: {
        preset: range.preset,
        start: range.start.toISOString(),
        end: range.end.toISOString(),
      },
      totals: {
        revenue: 0,
        orders: 0,
        products: 0,
        users: 0,
      },
      orderCounts: {
        total: 0,
        pending: 0,
        inProgress: 0,
        delivered: 0,
        cancelledRejected: 0,
        returnRequested: 0,
        returned: 0,
        returnRejected: 0,
        byStatus: emptyStatusCounts,
      },
      revenue: {
        today: 0,
        yesterday: 0,
        thisWeek: 0,
        lastWeek: 0,
        thisMonth: 0,
        total: 0,
        dailyLast7Days: buildLast7DaySeries(ranges.now, ranges.timeZone, []),
      },
      lowStockProducts: [],
      topProducts: [],
      recentOrders: [],
    };
  }

  await connectDB();

  const [
    orderStatusAgg,
    revenueFacets,
    activeProductsCount,
    customerCount,
    lowStockDocs,
    topProductsAgg,
    recentOrderDocs,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    RevenueEntry.aggregate<{
      rangeRevenue: { total: number }[];
      today: { total: number }[];
      yesterday: { total: number }[];
      thisWeek: { total: number }[];
      lastWeek: { total: number }[];
      thisMonth: { total: number }[];
      total: { total: number }[];
      dailyLast7Days: { _id: string; revenue: number }[];
    }>([
      {
        $facet: {
          rangeRevenue: [
            { $match: { createdAt: { $gte: range.start, $lte: range.end } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          today: [
            {
              $match: {
                createdAt: { $gte: ranges.today.start, $lte: ranges.today.end },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          yesterday: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.yesterday.start,
                  $lt: ranges.yesterday.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisWeek: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.thisWeek.start,
                  $lte: ranges.thisWeek.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          lastWeek: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.lastWeek.start,
                  $lt: ranges.lastWeek.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisMonth: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.thisMonth.start,
                  $lte: ranges.thisMonth.end,
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          total: [{ $group: { _id: null, total: { $sum: "$amount" } } }],
          dailyLast7Days: [
            {
              $match: {
                createdAt: {
                  $gte: ranges.last7Days.start,
                  $lte: ranges.last7Days.end,
                },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: "%Y-%m-%d",
                    date: "$createdAt",
                    timezone: ranges.timeZone,
                  },
                },
                revenue: { $sum: "$amount" },
              },
            },
            { $sort: { _id: 1 } },
          ],
        },
      },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1, name: 1 })
      .limit(10)
      .select("name slug stock price category image")
      .lean(),
    Order.aggregate<{
      _id: string;
      name: string;
      unitsSold: number;
      revenue: number;
    }>([
      {
        $match: {
          status: { $in: ["CONFIRMED", "SHIPPED", "DELIVERED"] },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          name: { $first: "$items.name" },
          unitsSold: { $sum: "$items.quantity" },
          revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
        },
      },
      { $sort: { unitsSold: -1, revenue: -1 } },
      { $limit: 5 },
    ]),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const byStatus = createEmptyStatusCounts();
  let totalOrders = 0;
  for (const row of orderStatusAgg) {
    if (ORDER_STATUS_LIST.includes(row._id as OrderStatus)) {
      byStatus[row._id as OrderStatus] = row.count;
    }
    totalOrders += row.count;
  }

  const rev = revenueFacets[0];
  const pickSum = (bucket?: { total: number }[]) =>
    Number((bucket?.[0]?.total ?? 0).toFixed(2));

  return {
    range: {
      preset: range.preset,
      start: range.start.toISOString(),
      end: range.end.toISOString(),
    },
    totals: {
      revenue: pickSum(rev?.rangeRevenue),
      orders: totalOrders,
      products: activeProductsCount,
      users: customerCount,
    },
    orderCounts: {
      total: totalOrders,
      pending: byStatus.PENDING,
      inProgress: byStatus.CONFIRMED + byStatus.SHIPPED,
      delivered: byStatus.DELIVERED,
      cancelledRejected: byStatus.CANCELLED + byStatus.REJECTED,
      returnRequested: byStatus.RETURN_REQUESTED,
      returned: byStatus.RETURNED,
      returnRejected: byStatus.RETURN_REJECTED,
      byStatus,
    },
    revenue: {
      today: pickSum(rev?.today),
      yesterday: pickSum(rev?.yesterday),
      thisWeek: pickSum(rev?.thisWeek),
      lastWeek: pickSum(rev?.lastWeek),
      thisMonth: pickSum(rev?.thisMonth),
      total: pickSum(rev?.total),
      dailyLast7Days: buildLast7DaySeries(
        ranges.now,
        ranges.timeZone,
        rev?.dailyLast7Days ?? [],
      ),
    },
    lowStockProducts: lowStockDocs.map((doc) => ({
      _id: String(doc._id),
      name: String(doc.name),
      slug: String(doc.slug),
      stock: Number(doc.stock ?? 0),
      price: Number(doc.price ?? 0),
      category: String(doc.category ?? "general"),
      image: String(doc.image ?? "/globe.svg"),
    })),
    topProducts: topProductsAgg.map((row) => ({
      productId: String(row._id),
      name: String(row.name),
      unitsSold: Number(row.unitsSold ?? 0),
      revenue: Number((row.revenue ?? 0).toFixed(2)),
    })),
    recentOrders: recentOrderDocs.map((doc) => {
      const rawUser = doc.user as unknown as Record<string, unknown> | null;
      const isPopulated =
        rawUser && typeof rawUser === "object" && "_id" in rawUser;
      const rawItems = Array.isArray(doc.items) ? doc.items : [];

      return {
        _id: String(doc._id),
        orderNumber: String(doc.orderNumber),
        userId: isPopulated ? String(rawUser._id) : String(doc.user),
        customerName:
          isPopulated && rawUser.name ? String(rawUser.name) : undefined,
        customerEmail:
          isPopulated && rawUser.email ? String(rawUser.email) : undefined,
        items: rawItems.map((rawItem) => {
          const item = rawItem as unknown as Record<string, unknown>;
          return {
            productId: String(item.product),
            name: String(item.name),
            price: Number(item.price),
            quantity: Number(item.quantity),
            image: item.image ? String(item.image) : undefined,
            variant: item.variant ? String(item.variant) : undefined,
          };
        }),
        shippingAddress: doc.shippingAddress as OrderType["shippingAddress"],
        paymentMethod: doc.paymentMethod as OrderType["paymentMethod"],
        subtotal: Number(doc.subtotal),
        shippingCost: Number(doc.shippingCost),
        tax: Number(doc.tax ?? 0),
        total: Number(doc.total),
        status: doc.status as OrderType["status"],
        deliveredAt: doc.deliveredAt
          ? new Date(String(doc.deliveredAt)).toISOString()
          : undefined,
        statusHistory: [],
        createdAt: doc.createdAt
          ? new Date(String(doc.createdAt)).toISOString()
          : undefined,
      };
    }),
  };
}

export async function getAdminUsers(params: {
  search?: string;
  page?: number;
  limit?: number;
} = {}): Promise<{
  users: AdminUserRow[];
  total: number;
  page: number;
  totalPages: number;
}> {
  const limit = Math.max(1, Math.min(50, params.limit ?? 20));
  const requestedPage = Math.max(1, params.page ?? 1);

  if (!hasValidMongoUri()) {
    return { users: [], total: 0, page: 1, totalPages: 1 };
  }

  await connectDB();

  const query: Record<string, unknown> = {};
  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    const escaped = trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [{ name: regex }, { email: regex }];
  }

  const total = await User.countDocuments(query);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(requestedPage, totalPages);
  const skip = (page - 1) * limit;

  const userDocs = await User.find(query)
    .select("name email role createdAt")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const userIds = userDocs.map((u) => u._id);
  const orderAgg =
    userIds.length > 0
      ? await Order.aggregate<{
          _id: string;
          orderCount: number;
          totalSpent: number;
        }>([
          { $match: { user: { $in: userIds } } },
          {
            $group: {
              _id: "$user",
              orderCount: { $sum: 1 },
              totalSpent: { $sum: "$total" },
            },
          },
        ])
      : [];

  const statsMap = new Map(
    orderAgg.map((row) => [
      String(row._id),
      {
        orderCount: Number(row.orderCount ?? 0),
        totalSpent: Number((row.totalSpent ?? 0).toFixed(2)),
      },
    ]),
  );

  return {
    users: userDocs.map((doc) => {
      const id = String(doc._id);
      const stats = statsMap.get(id);
      return {
        _id: id,
        name: String(doc.name ?? ""),
        email: String(doc.email ?? ""),
        role: (doc.role as "USER" | "ADMIN") ?? "USER",
        createdAt: doc.createdAt
          ? new Date(String(doc.createdAt)).toISOString()
          : new Date().toISOString(),
        orderCount: stats?.orderCount ?? 0,
        totalSpent: stats?.totalSpent ?? 0,
      };
    }),
    total,
    page,
    totalPages,
  };
}
