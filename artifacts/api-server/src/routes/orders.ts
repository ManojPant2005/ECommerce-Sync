import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, cartItemsTable, productsTable, usersTable } from "@workspace/db";
import {
  CreateOrderBody,
  UpdateOrderStatusBody,
  UpdateOrderStatusParams,
  ListOrdersQueryParams,
  GetOrderParams,
  TrackOrderQueryParams,
} from "@workspace/api-zod";
import { generateOrderNumber } from "../lib/auth";

const TAX_RATE = 0.05;
const DELIVERY_CHARGE = 50;
const FREE_DELIVERY_THRESHOLD = 500;

const router: IRouter = Router();

router.get("/orders", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const parsed = ListOrdersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { page = 1, limit = 20, status } = parsed.data;
  const offset = ((page ?? 1) - 1) * (limit ?? 20);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  const isAdmin = user?.permissions === 1;

  const conditions = [];
  if (!isAdmin) conditions.push(eq(ordersTable.userId, userId));
  if (status) conditions.push(eq(ordersTable.orderStatus, status));
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [orders, countResult] = await Promise.all([
    db.select().from(ordersTable).where(where).orderBy(sql`${ordersTable.orderDate} DESC`).limit(limit ?? 20).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(where),
  ]);

  const ordersWithItems = await Promise.all(orders.map(fetchOrderFull));
  res.json({
    orders: ordersWithItems,
    total: Number(countResult[0]?.count ?? 0),
    page: page ?? 1,
    limit: limit ?? 20,
  });
});

router.get("/orders/track", async (req, res): Promise<void> => {
  const parsed = TrackOrderQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { orderNumber, email } = parsed.data;
  const [order] = await db.select().from(ordersTable)
    .where(and(eq(ordersTable.orderNumber, orderNumber), eq(ordersTable.deliveryEmail, email)));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(await fetchOrderFull(order));
});

router.post("/orders", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const sessionId = req.sessionID;
  const cartItems = await db.select({ cartItem: cartItemsTable, product: productsTable })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const subTotal = cartItems.reduce((s, { cartItem, product }) => {
    const price = product.discountPrice ? Number(product.discountPrice) : Number(product.price);
    return s + price * cartItem.quantity;
  }, 0);
  const deliveryCharges = subTotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const tax = Math.round(subTotal * TAX_RATE * 100) / 100;
  const totalAmount = subTotal + deliveryCharges + tax;
  const orderNumber = generateOrderNumber();

  const [order] = await db.insert(ordersTable).values({
    orderNumber,
    userId,
    subTotal: String(subTotal),
    deliveryCharges: String(deliveryCharges),
    tax: String(tax),
    totalAmount: String(totalAmount),
    deliveryName: parsed.data.deliveryName,
    deliveryPhone: parsed.data.deliveryPhone,
    deliveryEmail: parsed.data.deliveryEmail,
    deliveryAddress: parsed.data.deliveryAddress,
    deliveryCity: parsed.data.deliveryCity,
    deliveryState: parsed.data.deliveryState,
    deliveryPincode: parsed.data.deliveryPincode,
    paymentMethod: parsed.data.paymentMethod,
    paymentStatus: parsed.data.paymentId ? "Paid" : "Pending",
    orderStatus: "Pending Review",
  }).returning();

  // Insert order items
  await db.insert(orderItemsTable).values(cartItems.map(({ cartItem, product }) => {
    const unitPrice = Number(product.price);
    const discountPrice = product.discountPrice ? Number(product.discountPrice) : null;
    const finalPrice = discountPrice ?? unitPrice;
    return {
      orderId: order.id,
      productId: product.id,
      productName: product.name,
      productImage: product.imageUrl,
      productSku: product.sku,
      productWeight: product.weight,
      quantity: cartItem.quantity,
      unitPrice: String(unitPrice),
      discountPrice: discountPrice != null ? String(discountPrice) : null,
      finalPrice: String(finalPrice),
      lineTotal: String(finalPrice * cartItem.quantity),
    };
  }));

  // Clear cart
  await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, sessionId));

  res.status(201).json(await fetchOrderFull(order));
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const params = GetOrderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, params.data.id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(await fetchOrderFull(order));
});

router.patch("/orders/:id/status", async (req, res): Promise<void> => {
  const params = UpdateOrderStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateOrderStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: Record<string, unknown> = { orderStatus: parsed.data.orderStatus };
  if (parsed.data.paymentStatus) updateData.paymentStatus = parsed.data.paymentStatus;
  if (parsed.data.expectedDeliveryDate) updateData.expectedDeliveryDate = new Date(parsed.data.expectedDeliveryDate);
  if (parsed.data.actualDeliveryDate) updateData.actualDeliveryDate = new Date(parsed.data.actualDeliveryDate);

  const [order] = await db.update(ordersTable).set(updateData).where(eq(ordersTable.id, params.data.id)).returning();
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json(await fetchOrderFull(order));
});

async function fetchOrderFull(order: typeof ordersTable.$inferSelect) {
  const [items, userRows] = await Promise.all([
    db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id)),
    db.select().from(usersTable).where(eq(usersTable.id, order.userId)),
  ]);

  const user = userRows[0];
  const { passwordHash: _h, passwordSalt: _s, ...safeUser } = user ?? {} as typeof usersTable.$inferSelect;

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
    user: user ? safeUser : undefined,
  };
}

export default router;
