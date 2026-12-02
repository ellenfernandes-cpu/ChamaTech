import { Bell, CheckCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { tempoRelativo } from "@/features/chamados/lib/formatadores";
import { cn } from "@/lib/utils";
import { useNotificacoes } from "../hooks/useNotificacoes";

export function NotificacoesMenu() {
  const { itens, naoLidas, vistoEm, marcarComoLidas } = useNotificacoes();
  const navigate = useNavigate();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notificações (${naoLidas} não lidas)`}>
          <Bell />
          {naoLidas > 0 && (
            <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-status-sla px-1 text-[10px] font-bold leading-4 text-white">
              {naoLidas > 9 ? "9+" : naoLidas}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between px-3 py-2">
          <DropdownMenuLabel className="p-0">Notificações</DropdownMenuLabel>
          {naoLidas > 0 && (
            <button
              onClick={marcarComoLidas}
              className="flex cursor-pointer items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <CheckCheck className="size-3.5" /> Marcar como lidas
            </button>
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />
        <div className="max-h-96 overflow-y-auto p-1">
          {itens.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">Nenhuma notificação por enquanto.</p>
          )}
          {itens.map((n) => (
            <DropdownMenuItem
              key={n.id}
              onSelect={() => navigate(`/chamado/${n.chamadoId}`)}
              className="flex items-start gap-2.5 py-2"
            >
              <span
                className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.quando > vistoEm ? "bg-primary" : "bg-transparent")}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{n.titulo}</p>
                <p className="truncate text-xs text-muted-foreground">{n.descricao}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{tempoRelativo(n.quando)}</p>
              </div>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
