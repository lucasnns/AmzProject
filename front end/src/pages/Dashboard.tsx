import { useGetDashboardMetrics } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, DollarSign, ShoppingBag, CreditCard, ArrowUpRight } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";
import { StatusBadge } from "@/components/ui/status-badge";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: metrics, isLoading, isError } = useGetDashboardMetrics();

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 bg-muted/50 rounded-lg w-48"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-muted/50 rounded-2xl"></div>
          ))}
        </div>
        <div className="h-[400px] bg-muted/50 rounded-2xl"></div>
      </div>
    );
  }

  if (isError || !metrics) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mx-auto">
            <Activity className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-display font-semibold">Erro ao carregar dados</h2>
          <p className="text-muted-foreground">Não foi possível conectar ao servidor. Tente novamente mais tarde.</p>
        </div>
      </div>
    );
  }

  const kpis = [
    {
      title: "Total de Pedidos",
      value: metrics.totalOrders.toString(),
      icon: ShoppingBag,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      trend: "+12.5%",
    },
    {
      title: "Faturamento Total",
      value: formatCurrency(metrics.totalRevenue),
      icon: DollarSign,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      trend: "+8.2%",
    },
    {
      title: "Lucro Líquido",
      value: formatCurrency(metrics.totalProfit),
      icon: ArrowUpRight,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
      trend: "+15.3%",
    },
    {
      title: "Taxas Pagas",
      value: formatCurrency(metrics.totalFees),
      icon: CreditCard,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
      trend: "-2.1%",
    },
  ];

  // Prepare chart data
  const chartData = Object.entries(metrics.ordersByStatus || {}).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    count: count as number,
  }));

  const COLORS = {
    Pendente: '#eab308',
    Processando: '#3b82f6',
    Enviado: '#a855f7',
    Entregue: '#10b981',
    Cancelado: '#ef4444',
    Devolvido: '#f97316',
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Visão geral da sua operação de ecommerce.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => (
          <motion.div key={kpi.title} variants={itemVariants}>
            <Card className="glass-panel overflow-hidden border-0 relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <CardContent className="p-6 relative z-10">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                    <p className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-foreground">{kpi.value}</p>
                  </div>
                  <div className={`p-3 rounded-2xl ${kpi.bg} ${kpi.color} shadow-inner`}>
                    <kpi.icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className={kpi.trend.startsWith('+') ? 'text-emerald-500 font-medium' : 'text-emerald-500 font-medium'}>
                    {kpi.trend}
                  </span>
                  <span className="text-muted-foreground ml-2">vs último mês</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="glass-panel h-full border-0">
            <CardHeader>
              <CardTitle className="font-display">Pedidos por Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip 
                      cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={50}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS] || 'hsl(var(--primary))'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} className="lg:col-span-1">
          <Card className="glass-panel h-full border-0 overflow-hidden flex flex-col">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="font-display">Pedidos Recentes</CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-y-auto">
              {metrics.recentOrders && metrics.recentOrders.length > 0 ? (
                <div className="divide-y divide-border/50">
                  {metrics.recentOrders.slice(0, 5).map((order) => (
                    <div key={order.id} className="p-4 hover:bg-white/5 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm text-foreground truncate max-w-[150px]">{order.cliente}</span>
                        <StatusBadge status={order.status} />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground truncate max-w-[150px]">{order.produto}</span>
                        <span className="font-semibold text-emerald-400">{formatCurrency(order.lucro)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full p-6 text-muted-foreground text-sm">
                  Nenhum pedido recente.
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
