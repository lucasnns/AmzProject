import { Router, type IRouter } from "express";
import { db, ordersTable } from "@workspace/db";
import { sql, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/metrics", async (_req, res) => {
  try {
    const [totals] = await db
      .select({
        totalOrders: sql<number>`count(*)`,
        totalRevenue: sql<number>`coalesce(sum(preco_venda::numeric), 0)`,
        totalProfit: sql<number>`coalesce(sum(lucro::numeric), 0)`,
        totalFees: sql<number>`coalesce(sum((preco_venda::numeric * taxa::numeric / 100)), 0)`,
      })
      .from(ordersTable);

    const byStatusResult = await db
      .select({
        status: ordersTable.status,
        count: sql<number>`count(*)`,
      })
      .from(ordersTable)
      .groupBy(ordersTable.status);

    const ordersByStatus: Record<string, number> = {};
    for (const row of byStatusResult) {
      ordersByStatus[row.status] = Number(row.count);
    }

    const recentOrdersResult = await db
      .select()
      .from(ordersTable)
      .orderBy(desc(ordersTable.createdAt))
      .limit(10);

    const recentOrders = recentOrdersResult.map((o) => ({
      ...o,
      precoCusto: parseFloat(o.precoCusto),
      taxa: parseFloat(o.taxa),
      precoVenda: parseFloat(o.precoVenda),
      lucro: parseFloat(o.lucro),
    }));

    res.json({
      totalOrders: Number(totals?.totalOrders ?? 0),
      totalRevenue: Number(totals?.totalRevenue ?? 0),
      totalProfit: Number(totals?.totalProfit ?? 0),
      totalFees: Number(totals?.totalFees ?? 0),
      ordersByStatus,
      recentOrders,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
