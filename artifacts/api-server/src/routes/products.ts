import { Router, type IRouter } from "express";
import { eq, ilike, and, gte, lte, desc, asc, sql } from "drizzle-orm";
import { db, productsTable, categoriesTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  CreateProductBody,
  GetProductParams,
  UpdateProductParams,
  UpdateProductBody,
  DeleteProductParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products", async (req, res): Promise<void> => {
  const query = ListProductsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { category, search, sort, minPrice, maxPrice, page = 1, limit = 12 } = query.data;

  const conditions: ReturnType<typeof eq>[] = [];
  if (category) conditions.push(eq(productsTable.category, category));
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
  if (minPrice != null) conditions.push(gte(productsTable.basePrice, String(minPrice)));
  if (maxPrice != null) conditions.push(lte(productsTable.basePrice, String(maxPrice)));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  let orderBy;
  switch (sort) {
    case "price_asc":
      orderBy = asc(productsTable.basePrice);
      break;
    case "price_desc":
      orderBy = desc(productsTable.basePrice);
      break;
    case "popular":
      orderBy = desc(productsTable.salesCount);
      break;
    default:
      orderBy = desc(productsTable.createdAt);
  }

  const offset = (page - 1) * limit;

  const [items, countResult] = await Promise.all([
    db.select().from(productsTable).where(whereClause).orderBy(orderBy).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(productsTable).where(whereClause),
  ]);

  res.json({
    items: items.map(p => ({ ...p, basePrice: Number(p.basePrice), customizationPrice: Number(p.customizationPrice) })),
    total: Number(countResult[0].count),
    page,
    limit,
  });
});

router.post("/products", async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    basePrice: String(parsed.data.basePrice),
    customizationPrice: String(parsed.data.customizationPrice),
  }).returning();

  res.status(201).json({ ...product, basePrice: Number(product.basePrice), customizationPrice: Number(product.customizationPrice) });
});

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable)
    .where(eq(productsTable.isActive, true))
    .orderBy(desc(productsTable.salesCount))
    .limit(8);
  res.json(products.map(p => ({ ...p, basePrice: Number(p.basePrice), customizationPrice: Number(p.customizationPrice) })));
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, params.data.id));
  if (!product) {
    res.status(404).json({ error: "Producto no encontrado" });
    return;
  }

  res.json({ ...product, basePrice: Number(product.basePrice), customizationPrice: Number(product.customizationPrice) });
});

router.patch("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.basePrice != null) updateData.basePrice = String(parsed.data.basePrice);
  if (parsed.data.customizationPrice != null) updateData.customizationPrice = String(parsed.data.customizationPrice);

  const [product] = await db.update(productsTable).set(updateData).where(eq(productsTable.id, params.data.id)).returning();
  if (!product) {
    res.status(404).json({ error: "Producto no encontrado" });
    return;
  }

  res.json({ ...product, basePrice: Number(product.basePrice), customizationPrice: Number(product.customizationPrice) });
});

router.delete("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(productsTable).where(eq(productsTable.id, params.data.id));
  res.sendStatus(204);
});

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db.select({
    id: categoriesTable.id,
    name: categoriesTable.name,
    slug: categoriesTable.slug,
  }).from(categoriesTable);

  const counts = await db.select({
    category: productsTable.category,
    count: sql<number>`count(*)`,
  }).from(productsTable).groupBy(productsTable.category);

  const countMap = new Map(counts.map(c => [c.category, Number(c.count)]));

  res.json(categories.map(c => ({ ...c, productCount: countMap.get(c.slug) ?? 0 })));
});

export default router;
