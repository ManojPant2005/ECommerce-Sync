import { Router, type IRouter } from "express";
import { eq, sql, gte, lte } from "drizzle-orm";
import { db, usersTable, productsTable, ordersTable, orderItemsTable, contactMessagesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/stats", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) { res.status(401).json({ error: "Not authenticated" }); return; }

  const [
    revenueResult,
    ordersResult,
    productsResult,
    usersResult,
    pendingResult,
    lowStockResult,
    unreadResult,
  ] = await Promise.all([
    db.select({ total: sql<number>`coalesce(sum(total_amount), 0)` }).from(ordersTable),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable),
    db.select({ count: sql<number>`count(*)` }).from(productsTable).where(eq(productsTable.isActive, true)),
    db.select({ count: sql<number>`count(*)` }).from(usersTable),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(eq(ordersTable.orderStatus, "Pending Review")),
    db.select({ count: sql<number>`count(*)` }).from(productsTable).where(lte(productsTable.stock, 5)),
    db.select({ count: sql<number>`count(*)` }).from(contactMessagesTable).where(eq(contactMessagesTable.isRead, false)),
  ]);

  res.json({
    totalRevenue: Number(revenueResult[0]?.total ?? 0),
    totalOrders: Number(ordersResult[0]?.count ?? 0),
    totalProducts: Number(productsResult[0]?.count ?? 0),
    totalUsers: Number(usersResult[0]?.count ?? 0),
    pendingOrders: Number(pendingResult[0]?.count ?? 0),
    lowStockProducts: Number(lowStockResult[0]?.count ?? 0),
    unreadMessages: Number(unreadResult[0]?.count ?? 0),
  });
});

router.get("/dashboard/recent-orders", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) { res.status(401).json({ error: "Not authenticated" }); return; }

  const orders = await db.select().from(ordersTable)
    .orderBy(sql`${ordersTable.orderDate} DESC`)
    .limit(10);

  const ordersWithItems = await Promise.all(orders.map(async order => {
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    return {
      ...order,
      subTotal: Number(order.subTotal),
      deliveryCharges: Number(order.deliveryCharges),
      tax: Number(order.tax),
      totalAmount: Number(order.totalAmount),
      items: items.map(i => ({
        ...i,
        unitPrice: Number(i.unitPrice),
        discountPrice: i.discountPrice != null ? Number(i.discountPrice) : null,
        finalPrice: Number(i.finalPrice),
        lineTotal: Number(i.lineTotal),
      })),
    };
  }));

  res.json(ordersWithItems);
});

router.get("/dashboard/order-status-breakdown", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) { res.status(401).json({ error: "Not authenticated" }); return; }

  const rows = await db.select({
    status: ordersTable.orderStatus,
    count: sql<number>`count(*)`,
  }).from(ordersTable).groupBy(ordersTable.orderStatus);

  res.json(rows.map(r => ({ status: r.status, count: Number(r.count) })));
});

router.get("/dashboard/revenue-by-month", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) { res.status(401).json({ error: "Not authenticated" }); return; }

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const rows = await db.select({
    month: sql<string>`to_char(order_date, 'YYYY-MM')`,
    revenue: sql<number>`coalesce(sum(total_amount), 0)`,
    orderCount: sql<number>`count(*)`,
  }).from(ordersTable)
    .where(gte(ordersTable.orderDate, sixMonthsAgo))
    .groupBy(sql`to_char(order_date, 'YYYY-MM')`)
    .orderBy(sql`to_char(order_date, 'YYYY-MM')`);

  res.json(rows.map(r => ({ month: r.month, revenue: Number(r.revenue), orderCount: Number(r.orderCount) })));
});

export default router;
