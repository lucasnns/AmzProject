import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useCreateOrder, useUpdateOrder, getListOrdersQueryKey } from "@/lib/api-client";
import type { Order } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const orderSchema = z.object({
  pedidoId: z.string().optional(),
  cliente: z.string().min(2, "Nome do cliente é obrigatório"),
  conta: z.string().min(1, "Conta é obrigatória"),
  produto: z.string().min(1, "Produto é obrigatório"),
  quantidade: z.coerce.number().min(1, "Mínimo de 1"),
  status: z.enum(["pendente", "processando", "enviado", "entregue", "cancelado", "devolvido"]),
  precoCusto: z.coerce.number().min(0, "Valor inválido"),
  taxa: z.coerce.number().min(0, "Taxa inválida"),
  precoVenda: z.coerce.number().min(0, "Valor inválido"),
});

type OrderFormValues = z.infer<typeof orderSchema>;

interface OrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order?: Order | null; // if passed, it's edit mode
}

export function OrderDialog({ open, onOpenChange, order }: OrderDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEdit = !!order;

  const createMutation = useCreateOrder();
  const updateMutation = useUpdateOrder();

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      pedidoId: "",
      cliente: "",
      conta: "",
      produto: "",
      quantidade: 1,
      status: "pendente",
      precoCusto: 0,
      taxa: 0,
      precoVenda: 0,
    }
  });

  // Reset form when dialog opens/closes or order changes
  useEffect(() => {
    if (open) {
      if (order) {
        form.reset({
          pedidoId: order.pedidoId ?? "",
          cliente: order.cliente,
          conta: order.conta,
          produto: order.produto,
          quantidade: order.quantidade,
          status: order.status as any,
          precoCusto: order.precoCusto,
          taxa: order.taxa,
          precoVenda: order.precoVenda,
        });
      } else {
        form.reset({
          pedidoId: "",
          cliente: "",
          conta: "",
          produto: "",
          quantidade: 1,
          status: "pendente",
          precoCusto: 0,
          taxa: 0,
          precoVenda: 0,
        });
      }
    }
  }, [open, order, form]);

  // Live preview calculation
  const values = form.watch();
  const precoCusto = Number(values.precoCusto) || 0;
  const precoVenda = Number(values.precoVenda) || 0;
  const taxa = Number(values.taxa) || 0;
  const lucroPreview = precoVenda - precoCusto - (precoVenda * (taxa / 100));

  const onSubmit = (data: OrderFormValues) => {
    if (isEdit && order) {
      updateMutation.mutate(
        { id: order.id, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
            toast({ title: "Pedido atualizado com sucesso" });
            onOpenChange(false);
          },
          onError: () => {
            toast({ title: "Erro ao atualizar", variant: "destructive" });
          }
        }
      );
    } else {
      createMutation.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
            toast({ title: "Pedido criado com sucesso" });
            onOpenChange(false);
          },
          onError: () => {
            toast({ title: "Erro ao criar", variant: "destructive" });
          }
        }
      );
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] glass-panel border-0 p-0 overflow-hidden">
        <div className="p-6 bg-card/80 backdrop-blur-md">
          <DialogHeader className="mb-6">
            <DialogTitle className="font-display text-2xl text-foreground">
              {isEdit ? "Editar Pedido" : "Novo Pedido"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="pedidoId">ID do Pedido <span className="text-muted-foreground text-xs font-normal">(opcional)</span></Label>
                <Input id="pedidoId" {...form.register("pedidoId")} className="bg-background/50 border-white/10 focus-visible:ring-primary" placeholder="Ex: ORD-001, MP-12345" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cliente">Cliente</Label>
                <Input id="cliente" {...form.register("cliente")} className="bg-background/50 border-white/10 focus-visible:ring-primary" placeholder="Nome do cliente" />
                {form.formState.errors.cliente && <span className="text-xs text-destructive">{form.formState.errors.cliente.message}</span>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="conta">Conta (Canal)</Label>
                <Input id="conta" {...form.register("conta")} className="bg-background/50 border-white/10 focus-visible:ring-primary" placeholder="Mercado Livre, Site, etc" />
                {form.formState.errors.conta && <span className="text-xs text-destructive">{form.formState.errors.conta.message}</span>}
              </div>
              
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="produto">Produto</Label>
                <Input id="produto" {...form.register("produto")} className="bg-background/50 border-white/10 focus-visible:ring-primary" placeholder="Nome do produto" />
                {form.formState.errors.produto && <span className="text-xs text-destructive">{form.formState.errors.produto.message}</span>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantidade">Quantidade</Label>
                <Input id="quantidade" type="number" {...form.register("quantidade")} className="bg-background/50 border-white/10 focus-visible:ring-primary" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select 
                  onValueChange={(val) => form.setValue("status", val as any)} 
                  defaultValue={form.getValues("status")}
                >
                  <SelectTrigger className="bg-background/50 border-white/10 focus:ring-primary">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    <SelectItem value="pendente">Pendente</SelectItem>
                    <SelectItem value="processando">Processando</SelectItem>
                    <SelectItem value="enviado">Enviado</SelectItem>
                    <SelectItem value="entregue">Entregue</SelectItem>
                    <SelectItem value="cancelado">Cancelado</SelectItem>
                    <SelectItem value="devolvido">Devolvido</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="precoCusto">Custo (R$)</Label>
                <Input id="precoCusto" type="number" step="0.01" {...form.register("precoCusto")} className="bg-background/50 border-white/10 focus-visible:ring-primary" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="precoVenda">Venda (R$)</Label>
                <Input id="precoVenda" type="number" step="0.01" {...form.register("precoVenda")} className="bg-background/50 border-white/10 focus-visible:ring-primary" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxa">Taxa (%)</Label>
                <Input id="taxa" type="number" step="0.01" {...form.register("taxa")} className="bg-background/50 border-white/10 focus-visible:ring-primary" />
              </div>
            </div>

            {/* Preview Box */}
            <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 flex justify-between items-center">
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Lucro Estimado</p>
                <p className="text-xs text-muted-foreground opacity-70">Venda - Custo - (Venda * Taxa%)</p>
              </div>
              <div className={`text-2xl font-display font-bold ${lucroPreview >= 0 ? 'text-emerald-400' : 'text-destructive'}`}>
                {formatCurrency(lucroPreview)}
              </div>
            </div>

            <DialogFooter className="pt-4 border-t border-border/50">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-white/10 hover:bg-white/5">
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25">
                {isPending ? "Salvando..." : isEdit ? "Salvar Alterações" : "Criar Pedido"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
