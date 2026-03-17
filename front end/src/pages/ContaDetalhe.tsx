import { Link, useParams } from "wouter";
import { useGetAccount, useGetAccountOrders } from "@/lib/api-client";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Loader2, ShoppingBag, DollarSign, TrendingUp, CreditCard } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";

export default function ContaDetalhe() {
  const { id } = useParams<{ id: string }>();
  const accountId = parseInt(id ?? "0");

  const { data: account, isLoading: loadingAccount } = useGetAccount(accountId);
  const { data: ordersData, isLoading: loadingOrders } = useGetAccountOrders(accountId);

  const isLoading = loadingAccount || loadingOrders;
  const orders = ordersData?.orders ?? [];

  const totalRevenue = orders.reduce((s, o) => s + o.precoVenda, 0);
  const totalProfit = orders.reduce((s, o) => s + o.lucro, 0);
  const totalFees = orders.reduce((s, o) => s + (o.precoVenda * o.taxa / 100), 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <p>Conta não encontrada.</p>
        <Link href="/contas">
          <Button variant="link" className="mt-2 text-primary">Voltar para Contas</Button>
        </Link>
      </div>
    );
  }

  const kpis = [
    { label: "Total de Pedidos", value: String(orders.length), icon: ShoppingBag, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Faturamento", value: formatCurrency(totalRevenue), icon: DollarSign, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Lucro Líquido", value: formatCurrency(totalProfit), icon: TrendingUp, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "Taxas Pagas", value: formatCurrency(totalFees), icon: CreditCard, color: "text-orange-500", bg: "bg-orange-500/10" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      {/* Back + Header */}
      <div className="flex items-center gap-4">
        <Link href="/contas">
          <Button variant="ghost" size="icon" className="rounded-xl hover:bg-white/5">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">{account.nome}</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{account.email}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="glass-panel border-0">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground">{kpi.label}</p>
                <div className={`p-2 rounded-xl ${kpi.bg}`}>
                  <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Orders Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border-0">
        <div className="p-4 border-b border-white/5 bg-card/40">
          <h2 className="font-semibold text-foreground">Pedidos desta conta</h2>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <ShoppingBag className="w-10 h-10 mb-3 opacity-30" />
            <p className="font-medium">Nenhum pedido nesta conta</p>
            <p className="text-sm mt-1">Crie pedidos com a conta <strong className="text-foreground">{account.nome}</strong> para vê-los aqui.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-background/80 sticky top-0 z-10">
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="font-medium">ID Pedido</TableHead>
                  <TableHead className="font-medium">Cliente</TableHead>
                  <TableHead className="font-medium">Produto</TableHead>
                  <TableHead className="font-medium">Qtd</TableHead>
                  <TableHead className="font-medium">Status</TableHead>
                  <TableHead className="font-medium text-right">Custo</TableHead>
                  <TableHead className="font-medium text-right">Taxa</TableHead>
                  <TableHead className="font-medium text-right">Venda</TableHead>
                  <TableHead className="font-medium text-right">Lucro</TableHead>
                  <TableHead className="font-medium text-right">Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell>
                      <div className="font-mono text-xs text-muted-foreground">#{order.id}</div>
                      {order.pedidoId && (
                        <div className="text-xs text-primary font-medium">{order.pedidoId}</div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{order.cliente}</TableCell>
                    <TableCell className="max-w-[180px]">
                      <span className="truncate block" title={order.produto}>{order.produto}</span>
                    </TableCell>
                    <TableCell>{order.quantidade}</TableCell>
                    <TableCell><StatusBadge status={order.status} /></TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">{formatCurrency(order.precoCusto)}</TableCell>
                    <TableCell className="text-right text-sm text-orange-400">{order.taxa}%</TableCell>
                    <TableCell className="text-right text-sm font-medium">{formatCurrency(order.precoVenda)}</TableCell>
                    <TableCell className="text-right">
                      <span className={`font-bold ${order.lucro >= 0 ? "text-emerald-400" : "text-destructive"}`}>
                        {formatCurrency(order.lucro)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </motion.div>
  );
}
