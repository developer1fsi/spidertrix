import { Router, type IRouter } from "express";
import { eq, gte, sql, desc } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, productsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [pendingOrders] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(eq(ordersTable.status, "pending"));
  const [totalOrders] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable);
  const [totalProducts] = await db.select({ count: sql<number>`count(*)` }).from(productsTable);

  const [salesTodayRow] = await db.select({ total: sql<number>`coalesce(sum(total::numeric), 0)` }).from(ordersTable).where(gte(ordersTable.createdAt, todayStart));
  const [monthlyRevenueRow] = await db.select({ total: sql<number>`coalesce(sum(total::numeric), 0)` }).from(ordersTable).where(gte(ordersTable.createdAt, monthStart));

  res.json({
    salesToday: Number(salesTodayRow.total),
    pendingOrders: Number(pendingOrders.count),
    totalUsers: 42,
    monthlyRevenue: Number(monthlyRevenueRow.total),
    totalOrders: Number(totalOrders.count),
    totalProducts: Number(totalProducts.count),
  });
});

router.get("/dashboard/sales-chart", async (_req, res): Promise<void> => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const results = await db.select({
    date: sql<string>`to_char(created_at, 'YYYY-MM-DD')`,
    sales: sql<number>`coalesce(sum(total::numeric), 0)`,
    orders: sql<number>`count(*)`,
  }).from(ordersTable)
    .where(gte(ordersTable.createdAt, thirtyDaysAgo))
    .groupBy(sql`to_char(created_at, 'YYYY-MM-DD')`)
    .orderBy(sql`to_char(created_at, 'YYYY-MM-DD')`);

  res.json(results.map(r => ({ date: r.date, sales: Number(r.sales), orders: Number(r.orders) })));
});

router.get("/dashboard/top-products", async (_req, res): Promise<void> => {
  const topProducts = await db.select({
    id: productsTable.id,
    name: productsTable.name,
    category: productsTable.category,
    salesCount: productsTable.salesCount,
    revenue: sql<number>`(${productsTable.basePrice}::numeric * ${productsTable.salesCount})`,
    image: sql<string>`${productsTable.images}[1]`,
  }).from(productsTable)
    .orderBy(desc(productsTable.salesCount))
    .limit(5);

  res.json(topProducts.map(p => ({
    ...p,
    revenue: Number(p.revenue),
    image: p.image ?? "",
  })));
});

router.get("/dashboard/recent-orders", async (_req, res): Promise<void> => {
  const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(10);

  const ordersWithItems = await Promise.all(orders.map(async (order) => {
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    return {
      ...order,
      total: Number(order.total),
      discount: order.discount != null ? Number(order.discount) : null,
      items: items.map(i => ({ ...i, price: Number(i.price) })),
    };
  }));

  res.json(ordersWithItems);
});

export default router;
