import { Router, type IRouter } from "express";
import { eq, and, gte, lt } from "drizzle-orm";
import { db, couponsTable } from "@workspace/db";
import {
  CreateCouponBody,
  ValidateCouponBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatCoupon(coupon: typeof couponsTable.$inferSelect) {
  return { ...coupon, value: Number(coupon.value), expiresAt: coupon.expiresAt.toISOString(), createdAt: coupon.createdAt.toISOString() };
}

router.get("/coupons", async (_req, res): Promise<void> => {
  const coupons = await db.select().from(couponsTable);
  res.json(coupons.map(formatCoupon));
});

router.post("/coupons", async (req, res): Promise<void> => {
  const parsed = CreateCouponBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [coupon] = await db.insert(couponsTable).values({
    ...parsed.data,
    value: String(parsed.data.value),
    expiresAt: new Date(parsed.data.expiresAt),
  }).returning();

  res.status(201).json(formatCoupon(coupon));
});

router.post("/coupons/validate", async (req, res): Promise<void> => {
  const parsed = ValidateCouponBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const now = new Date();
  const [coupon] = await db.select().from(couponsTable).where(
    and(
      eq(couponsTable.code, parsed.data.code.toUpperCase()),
      eq(couponsTable.isActive, true),
      gte(couponsTable.expiresAt, now),
    )
  );

  if (!coupon || coupon.usageCount >= coupon.maxUsage) {
    res.json({ valid: false, discount: null, type: null, message: "Cupón inválido o expirado" });
    return;
  }

  res.json({
    valid: true,
    discount: Number(coupon.value),
    type: coupon.type,
    message: `Cupón aplicado: ${coupon.type === "percentage" ? `${coupon.value}% de descuento` : `$${coupon.value} de descuento`}`,
  });
});

export default router;
