import { CircleDot, MessageSquare, RefreshCw } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn, iniciais } from "@/lib/utils";
import { formatarDataHora, tempoRelativo } from "../lib/formatadores";
import { STATUS } from "../types";

// Monta os eventos da linha do tempo a partir do chamado e dos comentários.
// eslint-disable-next-line react-refresh/only-export-components
export function montarEventos(chamado, comentarios) {
  const eventos = [
    {
      id: "abertura",
      tipo: "abertura",
      quando: chamado.criadoEm,
      autor: chamado.usuarioNome,
      perfil: "cliente",
      titulo: "Chamado aberto",
      texto: chamado.descricao,
    },
    ...comentarios.map((c) => ({
      id: `com-${c.id}`,
      tipo: "comentario",
      quando: c.criadoEm,
      autor: c.usuarioNome,
      perfil: c.perfil,
      texto: c.texto,
    })),
  ];

  // A API guarda só o status atual e a data da última atualização (sem histórico completo).
  const ultimoComentario = comentarios.at(-1)?.criadoEm;
  const atualizado = new Date(chamado.atualizadoEm).getTime();
  if (
    atualizado - new Date(chamado.criadoEm).getTime() > 2000 &&
    (!ultimoComentario || Math.abs(atualizado - new Date(ultimoComentario).getTime()) > 2000)
  ) {
    eventos.push({
      id: "status",
      tipo: "status",
      quando: chamado.atualizadoEm,
      titulo: `Status atual: ${STATUS[chamado.status]?.label ?? chamado.status}`,
    });
  }

  return eventos.sort((a, b) => new Date(a.quando) - new Date(b.quando));
}

export function Timeline({ eventos }) {
  return (
    <ol className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-4 before:w-px before:bg-border">
      {eventos.map((e) => (
        <li key={e.id} className="relative flex gap-4">
          {e.tipo === "status" ? (
            <div className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full border bg-card text-muted-foreground">
              <RefreshCw className="size-3.5" />
            </div>
          ) : (
            <Avatar className="z-10 ring-4 ring-card">
              <AvatarFallback
                className={cn(e.perfil === "atendente" && "bg-primary text-primary-foreground")}
              >
                {iniciais(e.autor)}
              </AvatarFallback>
            </Avatar>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              {e.tipo === "status" ? (
                <span className="font-medium text-muted-foreground">{e.titulo}</span>
              ) : (
                <>
                  <span className="font-semibold">{e.autor}</span>
                  <Badge variant={e.perfil === "atendente" ? "secondary" : "outline"} className="text-[10px]">
                    {e.perfil === "atendente" ? "Suporte" : "Cliente"}
                  </Badge>
                  {e.tipo === "abertura" ? (
                    <span className="flex items-center gap-1 text-muted-foreground"><CircleDot className="size-3" /> abriu o chamado</span>
                  ) : (
                    <span className="flex items-center gap-1 text-muted-foreground"><MessageSquare className="size-3" /> comentou</span>
                  )}
                </>
              )}
              <time className="text-xs text-muted-foreground" title={formatarDataHora(e.quando)}>
                · {tempoRelativo(e.quando)}
              </time>
            </div>
            {e.texto && (
              <div
                className={cn(
                  "mt-2 rounded-lg border p-3 text-sm whitespace-pre-wrap",
                  e.perfil === "atendente" ? "border-secondary bg-secondary/30" : "bg-card"
                )}
              >
                {e.texto}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
