import { useState } from "react";
import { cn } from "@/lib/utils";
import { useListOrders, useDeleteOrder, getListOrdersQueryKey } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import { OrderDialog } from "@/components/orders/OrderDialog";
import type { Order } from "@/lib/api-client";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, MoreHorizontal, Edit2, Trash2, FilterX, Loader2 } from "lucide-react";

export default function Pedidos() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const limit = 20;

  // Dialogs state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [deletingOrder, setDeletingOrder] = useState<Order | null>(null);

  // Queries
  const queryParams = { 
    page, 
    limit, 
    ...(search ? { search } : {}),
    ...(statusFilter !== "all" ? { status: statusFilter } : {})
  };
  
  const { data, isLoading, isError } = useListOrders(queryParams);

  const deleteMutation = useDeleteOrder();

  const handleDelete = () => {
    if (!deletingOrder) return;
    deleteMutation.mutate(
      { id: deletingOrder.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
          toast({ title: "Pedido excluído com sucesso" });
          setDeletingOrder(null);
        },
        onError: () => {
          toast({ title: "Erro ao excluir", variant: "destructive" });
          setDeletingOrder(null);
        }
      }
    );
  };

  const openEdit = (order: Order) => {
    setEditingOrder(order);
    setIsFormOpen(true);
  };

  const openCreate = () => {
    setEditingOrder(null);
    setIsFormOpen(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 flex flex-col h-full"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Pedidos</h1>
          <p className="text-muted-foreground mt-1">Gerencie e acompanhe todos os pedidos da operação.</p>
        </div>
        <Button onClick={openCreate} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 gap-2 rounded-xl h-11 px-6">
          <Plus className="w-4 h-4" />
          Novo Pedido
        </Button>
      </div>

      <div className="glass-panel rounded-2xl flex-1 flex flex-col overflow-hidden border-0">
        {/* Toolbar */}
        <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-4 items-center bg-card/40">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Buscar cliente, produto ou conta..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 bg-background/50 border-white/10 focus-visible:ring-primary rounded-xl"
            />
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48 bg-background/50 border-white/10 rounded-xl">
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent className="bg-card border-white/10">
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="pendente">Pendente</SelectItem>
                <SelectItem value="processando">Processando</SelectItem>
                <SelectItem value="enviado">Enviado</SelectItem>
                <SelectItem value="entregue">Entregue</SelectItem>
                <SelectItem value="cancelado">Cancelado</SelectItem>
                <SelectItem value="devolvido">Devolvido</SelectItem>
              </SelectContent>
            </Select>

            {(search || statusFilter !== "all") && (
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => { setSearch(""); setStatusFilter("all"); }}
                className="rounded-xl border-white/10 hover:bg-white/5"
                title="Limpar filtros"
              >
                <FilterX className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-auto relative min-h-[400px]">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-card/20 backdrop-blur-sm z-10">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <p>Erro ao carregar pedidos.</p>
              <Button variant="link" onClick={() => window.location.reload()} className="mt-2 text-primary">Tentar novamente</Button>
            </div>
          ) : !data || data.orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <Search className="w-8 h-8 opacity-50" />
              </div>
              <p className="text-lg font-medium text-foreground">Nenhum pedido encontrado</p>
              <p className="text-sm mt-1 max-w-md">Não localizamos nenhum pedido com os filtros atuais. Tente ajustar sua busca ou crie um novo pedido.</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-background/80 sticky top-0 z-10 backdrop-blur-md">
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="font-medium">ID / Pedido</TableHead>
                  <TableHead className="font-medium">Cliente</TableHead>
                  <TableHead className="font-medium">Produto / Qtd</TableHead>
                  <TableHead className="font-medium">Conta</TableHead>
                  <TableHead className="font-medium">Status</TableHead>
                  <TableHead className="font-medium text-right">Custo</TableHead>
                  <TableHead className="font-medium text-right">Taxa</TableHead>
                  <TableHead className="font-medium text-right">Venda</TableHead>
                  <TableHead className="font-medium text-right">Lucro</TableHead>
                  <TableHead className="font-medium text-right w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {data.orders.map((order) => (
                    <TableRow key={order.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                      <TableCell>
                        <div className="font-mono text-xs text-muted-foreground">#{order.id}</div>
                        {order.pedidoId && (
                          <div className="text-xs text-primary font-medium mt-0.5">{order.pedidoId}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-foreground">{order.cliente}</div>
                        <div className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</div>
                      </TableCell>
                      <TableCell>
                        <div className="truncate max-w-[200px] font-medium" title={order.produto}>{order.produto}</div>
                        <div className="text-xs text-muted-foreground">{order.quantidade} un</div>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-white/5 text-xs text-muted-foreground border border-white/5">
                          {order.conta}
                        </span>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={order.status} />
                      </TableCell>
                      <TableCell className="text-right text-sm text-muted-foreground">
                        {formatCurrency(order.precoCusto)}
                      </TableCell>
                      <TableCell className="text-right text-sm text-orange-400">
                        {order.taxa}%
                      </TableCell>
                      <TableCell className="text-right text-sm font-medium">
                        {formatCurrency(order.precoVenda)}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={cn(
                          "font-bold font-mono tracking-tight",
                          order.lucro >= 0 ? "text-emerald-400" : "text-destructive"
                        )}>
                          {formatCurrency(order.lucro)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card border-white/10 rounded-xl shadow-xl">
                            <DropdownMenuItem onClick={() => openEdit(order)} className="hover:bg-white/5 cursor-pointer">
                              <Edit2 className="mr-2 h-4 w-4" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-white/10" />
                            <DropdownMenuItem onClick={() => setDeletingOrder(order)} className="text-destructive hover:bg-destructive/10 hover:text-destructive cursor-pointer">
                              <Trash2 className="mr-2 h-4 w-4" /> Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
          )}
        </div>
        
        {/* Pagination */}
        {data && data.total > limit && (
          <div className="p-4 border-t border-white/5 bg-card/40 flex items-center justify-between text-sm text-muted-foreground">
            <div>
              Mostrando <span className="font-medium text-foreground">{(page - 1) * limit + 1}</span> a <span className="font-medium text-foreground">{Math.min(page * limit, data.total)}</span> de <span className="font-medium text-foreground">{data.total}</span> resultados
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="border-white/10 hover:bg-white/5"
              >
                Anterior
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setPage(p => p + 1)}
                disabled={page * limit >= data.total}
                className="border-white/10 hover:bg-white/5"
              >
                Próxima
              </Button>
            </div>
          </div>
        )}
      </div>

      <OrderDialog 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        order={editingOrder} 
      />

      <AlertDialog open={!!deletingOrder} onOpenChange={(open) => !open && setDeletingOrder(null)}>
        <AlertDialogContent className="glass-panel border-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o pedido de <strong>{deletingOrder?.cliente}</strong>? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 hover:bg-white/5">Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            >
              Sim, excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </motion.div>
  );
}
