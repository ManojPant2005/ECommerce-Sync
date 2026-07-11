import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import { AddToCartBody, UpdateCartItemBody, UpdateCartItemParams, RemoveCartItemParams } from "@workspace/api-zod";

const DELIVERY_CHARGE = 50;
const FREE_DELIVERY_THRESHOLD = 500;

const router: IRouter = Router();

router.get("/cart", async (req, res): Promise<void> => {
  const sessionId = req.sessionID;
  const items = await db.select({
    cartItem: cartItemsTable,
    product: productsTable,
  }).from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  const formatted = items.map(({ cartItem, product }) => ({
    id: cartItem.id,
    productId: cartItem.productId,
    quantity: cartItem.quantity,
    price: Number(cartItem.price),
    product: formatProduct(product),
  }));

  const subtotal = formatted.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryCharges = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  res.json({ items: formatted, subtotal, deliveryCharges, total: subtotal + deliveryCharges });
});

router.post("/cart/items", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { productId, quantity } = parsed.data;
  const sessionId = req.sessionID;

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const price = product.discountPrice ? Number(product.discountPrice) : Number(product.price);
  const [existing] = await db.select().from(cartItemsTable)
    .where(and(eq(cartItemsTable.sessionId, sessionId), eq(cartItemsTable.productId, productId)));

  if (existing) {
    await db.update(cartItemsTable)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({ sessionId, productId, quantity, price: String(price) });
  }

  const cartResponse = await buildCartResponse(sessionId);
  res.json(cartResponse);
});

router.patch("/cart/items/:productId", async (req, res): Promise<void> => {
  const params = UpdateCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const sessionId = req.sessionID;
  if (parsed.data.quantity <= 0) {
    await db.delete(cartItemsTable).where(and(eq(cartItemsTable.sessionId, sessionId), eq(cartItemsTable.productId, params.data.productId)));
  } else {
    await db.update(cartItemsTable).set({ quantity: parsed.data.quantity })
      .where(and(eq(cartItemsTable.sessionId, sessionId), eq(cartItemsTable.productId, params.data.productId)));
  }
  res.json(await buildCartResponse(sessionId));
});

router.delete("/cart/items/:productId", async (req, res): Promise<void> => {
  const params = RemoveCartItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const sessionId = req.sessionID;
  await db.delete(cartItemsTable).where(and(eq(cartItemsTable.sessionId, sessionId), eq(cartItemsTable.productId, params.data.productId)));
  res.json(await buildCartResponse(sessionId));
});

router.delete("/cart", async (req, res): Promise<void> => {
  await db.delete(cartItemsTable).where(eq(cartItemsTable.sessionId, req.sessionID));
  res.json({ success: true, message: "Cart cleared" });
});

async function buildCartResponse(sessionId: string) {
  const items = await db.select({
    cartItem: cartItemsTable,
    product: productsTable,
  }).from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  const formatted = items.map(({ cartItem, product }) => ({
    id: cartItem.id,
    productId: cartItem.productId,
    quantity: cartItem.quantity,
    price: Number(cartItem.price),
    product: formatProduct(product),
  }));

  const subtotal = formatted.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryCharges = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  return { items: formatted, subtotal, deliveryCharges, total: subtotal + deliveryCharges };
}

function formatProduct(p: typeof productsTable.$inferSelect) {
  return {
    ...p,
    price: Number(p.price),
    discountPrice: p.discountPrice != null ? Number(p.discountPrice) : null,
    rating: p.rating != null ? Number(p.rating) : null,
  };
}

export default router;
