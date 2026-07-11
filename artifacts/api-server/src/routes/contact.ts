import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, contactMessagesTable } from "@workspace/db";
import {
  SubmitContactMessageBody,
  ListContactMessagesQueryParams,
  MarkMessageReadParams,
  MarkMessageReadBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/contact", async (req, res): Promise<void> => {
  const parsed = SubmitContactMessageBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  await db.insert(contactMessagesTable).values(parsed.data);
  res.status(201).json({ success: true, message: "Message sent" });
});

router.get("/contact/messages", async (req, res): Promise<void> => {
  const parsed = ListContactMessagesQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  let query = db.select().from(contactMessagesTable);
  if (parsed.data.unreadOnly) {
    const messages = await db.select().from(contactMessagesTable)
      .where(eq(contactMessagesTable.isRead, false))
      .orderBy(contactMessagesTable.createdAt);
    res.json(messages);
    return;
  }
  const messages = await query.orderBy(contactMessagesTable.createdAt);
  res.json(messages);
});

router.patch("/contact/messages/:id/read", async (req, res): Promise<void> => {
  const params = MarkMessageReadParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = MarkMessageReadBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [msg] = await db.update(contactMessagesTable).set({
    isRead: parsed.data.isRead,
    readAt: parsed.data.isRead ? new Date() : null,
  }).where(eq(contactMessagesTable.id, params.data.id)).returning();
  if (!msg) { res.status(404).json({ error: "Message not found" }); return; }
  res.json(msg);
});

export default router;
