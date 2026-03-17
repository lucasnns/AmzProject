import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/api-client/src/generated/api.schemas";

interface StatusBadgeProps {
  status: OrderStatus | string;
  className?: string;
}

const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
  pendente: { bg: "bg-yellow-500/10", text: "text-yellow-500", label: "Pendente" },
  processando: { bg: "bg-blue-500/10", text: "text-blue-500", label: "Processando" },
  enviado: { bg: "bg-purple-500/10", text: "text-purple-400", label: "Enviado" },
  entregue: { bg: "bg-emerald-500/10", text: "text-emerald-500", label: "Entregue" },
  cancelado: { bg: "bg-red-500/10", text: "text-red-500", label: "Cancelado" },
  devolvido: { bg: "bg-orange-500/10", text: "text-orange-500", label: "Devolvido" },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status.toLowerCase()] || { 
    bg: "bg-gray-500/10", 
    text: "text-gray-400", 
    label: status 
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border border-current/10",
        config.bg,
        config.text,
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {config.label}
    </span>
  );
}
