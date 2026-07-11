import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, carouselSlidesTable } from "@workspace/db";
import {
  CreateCarouselSlideBody,
  UpdateCarouselSlideParams,
  UpdateCarouselSlideBody,
  DeleteCarouselSlideParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/carousel", async (_req, res): Promise<void> => {
  const slides = await db.select().from(carouselSlidesTable)
    .where(eq(carouselSlidesTable.isActive, true))
    .orderBy(carouselSlidesTable.sortOrder);
  res.json(slides);
});

router.post("/carousel", async (req, res): Promise<void> => {
  const parsed = CreateCarouselSlideBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [slide] = await db.insert(carouselSlidesTable).values(parsed.data).returning();
  res.status(201).json(slide);
});

router.patch("/carousel/:id", async (req, res): Promise<void> => {
  const params = UpdateCarouselSlideParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = UpdateCarouselSlideBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [slide] = await db.update(carouselSlidesTable).set(parsed.data).where(eq(carouselSlidesTable.id, params.data.id)).returning();
  if (!slide) { res.status(404).json({ error: "Slide not found" }); return; }
  res.json(slide);
});

router.delete("/carousel/:id", async (req, res): Promise<void> => {
  const params = DeleteCarouselSlideParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [slide] = await db.delete(carouselSlidesTable).where(eq(carouselSlidesTable.id, params.data.id)).returning();
  if (!slide) { res.status(404).json({ error: "Slide not found" }); return; }
  res.json({ success: true, message: "Slide deleted" });
});

export default router;
