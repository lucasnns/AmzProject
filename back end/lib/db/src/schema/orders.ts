import { pgTable, serial, text, integer, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const orderStatusEnum = pgEnum("order_status", [
  "pendente",
  "processando",
  "enviado",
  "entregue",
  "cancelado",
  "devolvido",
]);

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  pedidoId: text("pedido_id"),
  cliente: text("cliente").notNull(),
  conta: text("conta").notNull(),
  produto: text("produto").notNull(),
  quantidade: integer("quantidade").notNull().default(1),
  status: orderStatusEnum("status").notNull().default("pendente"),
  precoCusto: numeric("preco_custo", { precision: 10, scale: 2 }).notNull(),
  taxa: numeric("taxa", { precision: 5, scale: 2 }).notNull().default("0"),
  precoVenda: numeric("preco_venda", { precision: 10, scale: 2 }).notNull(),
  lucro: numeric("lucro", { precision: 10, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({
  id: true,
  lucro: true,
  createdAt: true,
  updatedAt: true,
});

export const updateOrderSchema = insertOrderSchema.partial();

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type UpdateOrder = z.infer<typeof updateOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
