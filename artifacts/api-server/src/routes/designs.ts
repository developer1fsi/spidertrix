import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, designsTable } from "@workspace/db";
import {
  CreateDesignBody,
  GetDesignParams,
  DeleteDesignParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/designs", async (_req, res): Promise<void> => {
  const designs = await db.select().from(designsTable).orderBy(designsTable.createdAt);
  res.json(designs);
});

router.post("/designs", async (req, res): Promise<void> => {
  const parsed = CreateDesignBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [design] = await db.insert(designsTable).values(parsed.data).returning();
  res.status(201).json(design);
});

router.get("/designs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetDesignParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [design] = await db.select().from(designsTable).where(eq(designsTable.id, params.data.id));
  if (!design) {
    res.status(404).json({ error: "Diseño no encontrado" });
    return;
  }

  res.json(design);
});

router.delete("/designs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteDesignParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(designsTable).where(eq(designsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
