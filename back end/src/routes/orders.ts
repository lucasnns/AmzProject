import { Router, type IRouter } from "express";
import { db, ordersTable } from "@workspace/db";
import { eq, ilike, or, sql, desc, and } from "drizzle-orm";

const router: IRouter = Router();

function computeLucro(precoVenda: number, precoCusto: number, taxa: number): number {
  return precoVenda - precoCusto - (precoVenda * taxa / 100);
}

function mapOrder(o: typeof ordersTable.$inferSelect) {
  return {
    ...o,
    precoCusto: parseFloat(o.precoCusto),
    taxa: parseFloat(o.taxa),
    precoVenda: parseFloat(o.precoVenda),
    lucro: parseFloat(o.lucro),
  };
}

router.get("/orders", async (req, res) => {
  try {
    const { status, search, conta, page = "1", limit = "50" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(200, Math.max(1, parseInt(limit)));
    const offset = (pageNum - 1) * limitNum;

    const conditions: any[] = [];

    if (status && status !== "all") {
      const validStatuses = ["pendente", "processando", "enviado", "entregue", "cancelado", "devolvido"];
      if (validStatuses.includes(status)) {
        conditions.push(eq(ordersTable.status, status as any));
      }
    }

    if (conta) {
      conditions.push(eq(ordersTable.conta, conta));
    }

    if (search) {
      conditions.push(
        or(
          ilike(ordersTable.cliente, `%${search}%`),
          ilike(ordersTable.conta, `%${search}%`),
          ilike(ordersTable.produto, `%${search}%`),
          ilike(ordersTable.pedidoId, `%${search}%`)
        )
      );
    }

    const where = conditions.length === 0 ? undefined : conditions.length === 1 ? conditions[0] : and(...conditions);

    const [ordersResult, countResult] = await Promise.all([
      db.select().from(ordersTable).where(where).orderBy(desc(ordersTable.createdAt)).limit(limitNum).offset(offset),
      db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(where),
    ]);

    const total = Number(countResult[0]?.count ?? 0);
    res.json({ orders: ordersResult.map(mapOrder), total, page: pageNum, limit: limitNum });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/orders", async (req, res) => {
  try {
    const { pedidoId, cliente, conta, produto, quantidade, status, precoCusto, taxa, precoVenda } = req.body;

    if (!cliente || !conta || !produto || quantidade === undefined || !status || precoCusto === undefined || taxa === undefined || precoVenda === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const lucro = computeLucro(Number(precoVenda), Number(precoCusto), Number(taxa));

    const [order] = await db.insert(ordersTable).values({
      pedidoId: pedidoId || null,
      cliente,
      conta,
      produto,
      quantidade: Number(quantidade),
      status,
      precoCusto: String(Number(precoCusto).toFixed(2)),
      taxa: String(Number(taxa).toFixed(2)),
      precoVenda: String(Number(precoVenda).toFixed(2)),
      lucro: String(lucro.toFixed(2)),
    }).returning();

    res.status(201).json(mapOrder(order));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(mapOrder(order));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { pedidoId, cliente, conta, produto, quantidade, status, precoCusto, taxa, precoVenda } = req.body;

    const [existing] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
    if (!existing) return res.status(404).json({ error: "Order not found" });

    const updates: Record<string, any> = { updatedAt: new Date() };

    if (pedidoId !== undefined) updates.pedidoId = pedidoId || null;
    if (cliente !== undefined) updates.cliente = cliente;
    if (conta !== undefined) updates.conta = conta;
    if (produto !== undefined) updates.produto = produto;
    if (quantidade !== undefined) updates.quantidade = Number(quantidade);
    if (status !== undefined) updates.status = status;

    const newPrecoCusto = precoCusto !== undefined ? Number(precoCusto) : parseFloat(existing.precoCusto);
    const newTaxa = taxa !== undefined ? Number(taxa) : parseFloat(existing.taxa);
    const newPrecoVenda = precoVenda !== undefined ? Number(precoVenda) : parseFloat(existing.precoVenda);

    if (precoCusto !== undefined) updates.precoCusto = String(newPrecoCusto.toFixed(2));
    if (taxa !== undefined) updates.taxa = String(newTaxa.toFixed(2));
    if (precoVenda !== undefined) updates.precoVenda = String(newPrecoVenda.toFixed(2));
    updates.lucro = String(computeLucro(newPrecoVenda, newPrecoCusto, newTaxa).toFixed(2));

    const [order] = await db.update(ordersTable).set(updates).where(eq(ordersTable.id, id)).returning();
    res.json(mapOrder(order));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/orders/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(ordersTable).where(eq(ordersTable.id, id));
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
