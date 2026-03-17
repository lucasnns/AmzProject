/**
 * Seed - Popula o banco de dados com dados iniciais para teste
 * Execute com: npx tsx database/seed.ts
 */
import * as dotenv from "dotenv";
dotenv.config();

import { db } from "./index";
import { ordersTable, accountsTable } from "./schema";

async function seed() {
  console.log("🌱 Iniciando seed do banco de dados...");

  // Limpa as tabelas antes de inserir
  await db.delete(ordersTable);
  await db.delete(accountsTable);
  console.log("🗑️  Tabelas limpas.");

  // Cria contas
  const accounts = await db
    .insert(accountsTable)
    .values([
      { nome: "Shopee 1", email: "shopee1@loja.com", senha: "senha123" },
      { nome: "Shopee BR", email: "shopeebr@loja.com", senha: "senha123" },
      { nome: "Mercado Livre", email: "ml@loja.com", senha: "senha123" },
      { nome: "Amazon BR", email: "amazon@loja.com", senha: "senha123" },
    ])
    .returning();

  console.log(`✅ ${accounts.length} contas criadas.`);

  // Cria pedidos
  function lucro(venda: number, custo: number, taxa: number) {
    return (venda - custo - (venda * taxa) / 100).toFixed(2);
  }

  const orders = [
    {
      pedidoId: "ORD-001",
      cliente: "Maria Silva",
      conta: "Shopee BR",
      produto: "Tênis Nike Air Max",
      quantidade: 2,
      status: "entregue" as const,
      precoCusto: "150.00",
      taxa: "12.5",
      precoVenda: "299.90",
      lucro: lucro(299.90, 150.0, 12.5),
    },
    {
      pedidoId: "ORD-002",
      cliente: "João Santos",
      conta: "Mercado Livre",
      produto: "Mochila Adidas",
      quantidade: 1,
      status: "enviado" as const,
      precoCusto: "80.00",
      taxa: "15",
      precoVenda: "169.90",
      lucro: lucro(169.9, 80.0, 15),
    },
    {
      pedidoId: "ORD-003",
      cliente: "Ana Lima",
      conta: "Amazon BR",
      produto: "Fone Bluetooth JBL",
      quantidade: 3,
      status: "processando" as const,
      precoCusto: "95.00",
      taxa: "10",
      precoVenda: "189.90",
      lucro: lucro(189.9, 95.0, 10),
    },
    {
      pedidoId: "ORD-004",
      cliente: "Carlos Oliveira",
      conta: "Shopee BR",
      produto: "Camisa Polo",
      quantidade: 5,
      status: "pendente" as const,
      precoCusto: "35.00",
      taxa: "12.5",
      precoVenda: "89.90",
      lucro: lucro(89.9, 35.0, 12.5),
    },
    {
      pedidoId: "ORD-005",
      cliente: "Fernanda Costa",
      conta: "Mercado Livre",
      produto: "Relógio Xiaomi",
      quantidade: 1,
      status: "entregue" as const,
      precoCusto: "120.00",
      taxa: "13",
      precoVenda: "249.90",
      lucro: lucro(249.9, 120.0, 13),
    },
    {
      pedidoId: "ORD-006",
      cliente: "Matheus Rocha",
      conta: "Shopee 1",
      produto: "Cadeira de Rodas",
      quantidade: 2,
      status: "pendente" as const,
      precoCusto: "50.00",
      taxa: "12.5",
      precoVenda: "150.00",
      lucro: lucro(150.0, 50.0, 12.5),
    },
    {
      pedidoId: "ORD-007",
      cliente: "Patricia Gomes",
      conta: "Amazon BR",
      produto: "Smartwatch Samsung",
      quantidade: 2,
      status: "enviado" as const,
      precoCusto: "350.00",
      taxa: "8",
      precoVenda: "699.90",
      lucro: lucro(699.9, 350.0, 8),
    },
    {
      pedidoId: "ORD-008",
      cliente: "Lucas Martins",
      conta: "Shopee BR",
      produto: "Calça Jeans",
      quantidade: 3,
      status: "entregue" as const,
      precoCusto: "45.00",
      taxa: "12.5",
      precoVenda: "99.90",
      lucro: lucro(99.9, 45.0, 12.5),
    },
    {
      pedidoId: "ORD-009",
      cliente: "Mariana Rocha",
      conta: "Mercado Livre",
      produto: "Perfume Importado",
      quantidade: 1,
      status: "devolvido" as const,
      precoCusto: "200.00",
      taxa: "15",
      precoVenda: "449.90",
      lucro: lucro(449.9, 200.0, 15),
    },
    {
      pedidoId: "ORD-010",
      cliente: "Diego Ferreira",
      conta: "Amazon BR",
      produto: "Tablet Samsung",
      quantidade: 1,
      status: "cancelado" as const,
      precoCusto: "800.00",
      taxa: "10",
      precoVenda: "1499.90",
      lucro: lucro(1499.9, 800.0, 10),
    },
  ];

  await db.insert(ordersTable).values(orders);
  console.log(`✅ ${orders.length} pedidos criados.`);

  console.log("🎉 Seed concluído com sucesso!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Erro no seed:", err);
  process.exit(1);
});
