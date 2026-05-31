import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import ordersRouter from "./orders";
import designsRouter from "./designs";
import cartRouter from "./cart";
import couponsRouter from "./coupons";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(designsRouter);
router.use(cartRouter);
router.use(couponsRouter);
router.use(dashboardRouter);

export default router;
