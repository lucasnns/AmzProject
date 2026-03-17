import { useState } from "react";
import { Link } from "wouter";
import { useListAccounts, useDeleteAccount, getListAccountsQueryKey, useCreateAccount, useUpdateAccount } from "@/lib/api-client";
import type { Account } from "@/lib/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, ShoppingBag, MoreHorizontal, Edit2, Trash2, Eye, Loader2, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

function AccountDialog({
  open, onOpenChange, account,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  account?: Account | null;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEdit = !!account;
  const createMutation = useCreateAccount();
  const updateMutation = useUpdateAccount();

  const [form, setForm] = useState({ nome: "", email: "", senha: "" });
  const [showSenha, setShowSenha] = useState(false);

  const handleOpen = (v: boolean) => {
    if (v && account) {
      setForm({ nome: account.nome, email: account.email, senha: account.senha });
    } else if (v) {
      setForm({ nome: "", email: "", senha: "" });
    }
    onOpenChange(v);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome || !form.email || !form.senha) return;

    if (isEdit && account) {
      updateMutation.mutate(
        { id: account.id, data: form },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListAccountsQueryKey() });
            toast({ title: "Conta atualizada com sucesso" });
            onOpenChange(false);
          },
          onError: () => toast({ title: "Erro ao atualizar", variant: "destructive" }),
        }
      );
    } else {
      createMutation.mutate(
        { data: form },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListAccountsQueryKey() });
            toast({ title: "Conta criada com sucesso" });
            onOpenChange(false);
          },
          onError: () => toast({ title: "Erro ao criar", variant: "destructive" }),
        }
      );
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className="sm:max-w-[480px] glass-panel border-0 p-0 overflow-hidden">
        <div className="p-6 bg-card/80 backdrop-blur-md">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-bold">{isEdit ? "Editar Conta" : "Nova Conta"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome da Conta</Label>
              <Input
                id="nome"
                value={form.nome}
                onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                placeholder="Ex: Shopee 1, Mercado Livre Principal"
                className="bg-background/50 border-white/10 focus-visible:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="email@conta.com"
                className="bg-background/50 border-white/10 focus-visible:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="senha">Senha</Label>
              <div className="relative">
                <Input
                  id="senha"
                  type={showSenha ? "text" : "password"}
                  value={form.senha}
                  onChange={(e) => setForm((f) => ({ ...f, senha: e.target.value }))}
                  placeholder="Senha da conta"
                  className="bg-background/50 border-white/10 focus-visible:ring-primary pr-20"
                />
                <button
                  type="button"
                  onClick={() => setShowSenha((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showSenha ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>
            <DialogFooter className="pt-4 border-t border-border/50 mt-6">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-white/10 hover:bg-white/5">
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending || !form.nome || !form.email || !form.senha} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                {isPending ? "Salvando..." : isEdit ? "Salvar" : "Criar Conta"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const ACCOUNT_COLORS = [
  "from-blue-500/20 to-blue-600/5 border-blue-500/20",
  "from-violet-500/20 to-violet-600/5 border-violet-500/20",
  "from-emerald-500/20 to-emerald-600/5 border-emerald-500/20",
  "from-orange-500/20 to-orange-600/5 border-orange-500/20",
  "from-pink-500/20 to-pink-600/5 border-pink-500/20",
  "from-cyan-500/20 to-cyan-600/5 border-cyan-500/20",
];

export default function Contas() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data, isLoading } = useListAccounts();
  const deleteMutation = useDeleteAccount();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [deletingAccount, setDeletingAccount] = useState<Account | null>(null);

  const handleDelete = () => {
    if (!deletingAccount) return;
    deleteMutation.mutate(
      { id: deletingAccount.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAccountsQueryKey() });
          toast({ title: "Conta excluída com sucesso" });
          setDeletingAccount(null);
        },
        onError: () => {
          toast({ title: "Erro ao excluir", variant: "destructive" });
          setDeletingAccount(null);
        },
      }
    );
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.07 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 28 } },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Contas</h1>
          <p className="text-muted-foreground mt-1">Gerencie suas contas e canais de venda.</p>
        </div>
        <Button
          onClick={() => { setEditingAccount(null); setIsFormOpen(true); }}
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 gap-2 rounded-xl h-11 px-6"
        >
          <Plus className="w-4 h-4" />
          Nova Conta
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : !data || data.accounts.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-muted-foreground border border-dashed border-border rounded-2xl">
          <Wallet className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-lg font-medium text-foreground">Nenhuma conta cadastrada</p>
          <p className="text-sm mt-1">Crie sua primeira conta para começar a organizar seus pedidos.</p>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {data.accounts.map((account, idx) => (
            <motion.div key={account.id} variants={itemVariants}>
              <div
                className={cn(
                  "relative rounded-2xl bg-gradient-to-br border p-6 flex flex-col gap-4 group transition-all duration-300 hover:shadow-lg hover:shadow-black/20",
                  ACCOUNT_COLORS[idx % ACCOUNT_COLORS.length]
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0 text-lg font-bold">
                      {account.nome.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-foreground truncate">{account.nome}</h3>
                      <p className="text-xs text-muted-foreground truncate">{account.email}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10 flex-shrink-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-card border-white/10 rounded-xl shadow-xl">
                      <DropdownMenuItem asChild className="hover:bg-white/5 cursor-pointer">
                        <Link href={`/contas/${account.id}`}>
                          <Eye className="mr-2 h-4 w-4" /> Ver Pedidos
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => { setEditingAccount(account); setIsFormOpen(true); }}
                        className="hover:bg-white/5 cursor-pointer"
                      >
                        <Edit2 className="mr-2 h-4 w-4" /> Editar
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-white/10" />
                      <DropdownMenuItem
                        onClick={() => setDeletingAccount(account)}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Excluir
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <ShoppingBag className="w-4 h-4" />
                    <span className="text-sm">
                      <span className="text-2xl font-bold text-foreground">{account.totalPedidos}</span>
                      <span className="ml-1 text-xs">pedido{account.totalPedidos !== 1 ? "s" : ""}</span>
                    </span>
                  </div>
                  <Link href={`/contas/${account.id}`}>
                    <Button variant="ghost" size="sm" className="rounded-xl text-xs gap-1.5 hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors">
                      <Eye className="w-3.5 h-3.5" />
                      Ver pedidos
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      <AccountDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        account={editingAccount}
      />

      <AlertDialog open={!!deletingAccount} onOpenChange={(open) => !open && setDeletingAccount(null)}>
        <AlertDialogContent className="glass-panel border-0">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a conta <strong>{deletingAccount?.nome}</strong>?
              Os pedidos vinculados não serão excluídos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 hover:bg-white/5">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
              Sim, excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
