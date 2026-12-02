import { GripVertical } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { tempoRelativo } from "../lib/formatadores";
import { ORDEM_STATUS, STATUS } from "../types";
import { PrioridadeBadge, SlaBadge } from "./Badges";

// Kanban por status. Arrastar um card faz PATCH /chamados/{id} (só atendentes).
export function ChamadosKanban({ chamados, podeMover, aoAlterarStatus }) {
  const [arrastando, setArrastando] = useState(null);
  const [colunaAlvo, setColunaAlvo] = useState(null);

  function soltar(status) {
    if (arrastando && arrastando.status !== status) aoAlterarStatus(arrastando.id, status);
    setArrastando(null);
    setColunaAlvo(null);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {ORDEM_STATUS.map((status) => {
        const itens = chamados.filter((c) => c.status === status);
        return (
          <section
            key={status}
            onDragOver={(e) => {
              if (!podeMover) return;
              e.preventDefault();
              setColunaAlvo(status);
            }}
            onDragLeave={() => setColunaAlvo((c) => (c === status ? null : c))}
            onDrop={() => soltar(status)}
            className={cn(
              "flex min-h-64 flex-col rounded-2xl border bg-muted/50 backdrop-blur transition-colors",
              colunaAlvo === status && arrastando?.status !== status && "border-primary bg-secondary/40"
            )}
          >
            <header className="flex items-center gap-2 border-b px-4 py-3">
              <span className="size-2.5 rounded-full" style={{ background: STATUS[status].cor }} />
              <h3 className="text-sm font-semibold">{STATUS[status].label}</h3>
              <span className="ml-auto rounded-full bg-card px-2 text-xs font-medium text-muted-foreground">{itens.length}</span>
            </header>
            <div className="flex flex-1 flex-col gap-2.5 p-3">
              {itens.length === 0 && <p className="py-8 text-center text-xs text-muted-foreground">Nenhum chamado</p>}
              {itens.map((c) => (
                <article
                  key={c.id}
                  draggable={podeMover}
                  onDragStart={() => setArrastando(c)}
                  onDragEnd={() => {
                    setArrastando(null);
                    setColunaAlvo(null);
                  }}
                  className={cn(
                    "group vidro rounded-xl border border-white/60 p-3 dark:border-white/10 transition-shadow hover:shadow-md",
                    podeMover && "cursor-grab active:cursor-grabbing",
                    arrastando?.id === c.id && "opacity-50"
                  )}
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="font-mono text-[11px] text-muted-foreground">{c.codigo}</span>
                    <PrioridadeBadge prioridade={c.prioridade} className="ml-auto" />
                    {podeMover && <GripVertical className="size-3.5 text-muted-foreground/50" />}
                  </div>
                  <Link to={`/chamado/${c.id}`} className="line-clamp-2 text-sm font-medium hover:text-primary">
                    {c.titulo}
                  </Link>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-muted-foreground">{c.usuarioNome} · {tempoRelativo(c.atualizadoEm)}</span>
                  </div>
                  {c.status !== "resolvido" && <SlaBadge chamado={c} className="mt-2" />}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
