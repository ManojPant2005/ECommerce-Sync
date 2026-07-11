import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import productsRouter from "./products";
import cartRouter from "./cart";
import ordersRouter from "./orders";
import usersRouter from "./users";
import carouselRouter from "./carousel";
import testimonialsRouter from "./testimonials";
import contactRouter from "./contact";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(productsRouter);
router.use(cartRouter);
router.use(ordersRouter);
router.use(usersRouter);
router.use(carouselRouter);
router.use(testimonialsRouter);
router.use(contactRouter);
router.use(dashboardRouter);

export default router;
