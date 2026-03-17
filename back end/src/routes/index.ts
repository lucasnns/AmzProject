import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ordersRouter from "./orders";
import dashboardRouter from "./dashboard";
import accountsRouter from "./accounts";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ordersRouter);
router.use(dashboardRouter);
router.use(accountsRouter);

export default router;
