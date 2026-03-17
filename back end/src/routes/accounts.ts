import { Router, type IRouter } from "express";
import { db, accountsTable, ordersTable } from "@workspace/db";
import { eq, sql, ilike } from "drizzle-orm";

const router: IRouter = Router();

router.get("/accounts", async (_req, res) => {
  try {
    const accounts = await db
      .select({
        id: accountsTable.id,
        nome: accountsTable.nome,
        email: accountsTable.email,
        senha: accountsTable.senha,
        totalPedidos: sql<number>`coalesce((select count(*) from orders where conta = ${accountsTable.nome}), 0)`,
        createdAt: accountsTable.createdAt,
        updatedAt: accountsTable.updatedAt,
      })
      .from(accountsTable)
      .orderBy(accountsTable.nome);

    res.json({ accounts: accounts.map(a => ({ ...a, totalPedidos: Number(a.totalPedidos) })) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/accounts", async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const [account] = await db.insert(accountsTable).values({ nome, email, senha }).returning();

    res.status(201).json({ ...account, totalPedidos: 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/accounts/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [account] = await db.select().from(accountsTable).where(eq(accountsTable.id, id));
    if (!account) return res.status(404).json({ error: "Account not found" });

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)` })
      .from(ordersTable)
      .where(eq(ordersTable.conta, account.nome));

    res.json({ ...account, totalPedidos: Number(total) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/accounts/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nome, email, senha } = req.body;

    const [existing] = await db.select().from(accountsTable).where(eq(accountsTable.id, id));
    if (!existing) return res.status(404).json({ error: "Account not found" });

    const updates: Record<string, any> = { updatedAt: new Date() };
    if (nome !== undefined) updates.nome = nome;
    if (email !== undefined) updates.email = email;
    if (senha !== undefined) updates.senha = senha;

    const [account] = await db.update(accountsTable).set(updates).where(eq(accountsTable.id, id)).returning();

    const [{ total }] = await db
      .select({ total: sql<number>`count(*)` })
      .from(ordersTable)
      .where(eq(ordersTable.conta, account.nome));

    res.json({ ...account, totalPedidos: Number(total) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/accounts/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(accountsTable).where(eq(accountsTable.id, id));
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/accounts/:id/orders", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [account] = await db.select().from(accountsTable).where(eq(accountsTable.id, id));
    if (!account) return res.status(404).json({ error: "Account not found" });

    const orders = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.conta, account.nome))
      .orderBy(ordersTable.createdAt);

    const mapped = orders.map((o) => ({
      ...o,
      precoCusto: parseFloat(o.precoCusto),
      taxa: parseFloat(o.taxa),
      precoVenda: parseFloat(o.precoVenda),
      lucro: parseFloat(o.lucro),
    }));

    res.json({ orders: mapped, total: mapped.length, page: 1, limit: mapped.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
