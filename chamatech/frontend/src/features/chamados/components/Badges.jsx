import { AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatarDuracao, situacaoSla } from "../lib/sla";
import { PRIORIDADE, STATUS } from "../types";

export function StatusBadge({ status, className }) {
  const s = STATUS[status] ?? { label: status, classe: "" };
  return (
    <Badge variant="outline" className={cn(s.classe, className)}>
      <span className="size-1.5 rounded-full" style={{ background: s.cor }} />
      {s.label}
    </Badge>
  );
}

export function PrioridadeBadge({ prioridade, className }) {
  const p = PRIORIDADE[prioridade] ?? { label: prioridade, classe: "" };
  return (
    <Badge variant="outline" className={cn(p.classe, className)}>
      {p.label}
    </Badge>
  );
}

const SLA_VISUAL = {
  no_prazo: { icone: Clock, classe: "text-muted-foreground bg-muted border-border", texto: (r) => `${formatarDuracao(r)} restantes` },
  em_risco: { icone: AlertTriangle, classe: "text-amber-700 dark:text-amber-400 bg-status-andamento/15 border-status-andamento/25", texto: (r) => `Em risco · ${formatarDuracao(r)}` },
  estourado: { icone: XCircle, classe: "text-status-sla bg-status-sla/10 border-status-sla/25", texto: (r) => `Estourado há ${formatarDuracao(r)}` },
  cumprido: { icone: CheckCircle2, classe: "text-status-resolvido bg-status-resolvido/10 border-status-resolvido/20", texto: () => "Cumprido" },
  violado: { icone: XCircle, classe: "text-status-sla bg-status-sla/10 border-status-sla/25", texto: () => "Violado" },
};

export function SlaBadge({ chamado, className }) {
  const { situacao, restanteMs } = situacaoSla(chamado);
  const v = SLA_VISUAL[situacao];
  const Icone = v.icone;
  return (
    <Badge variant="outline" className={cn(v.classe, className)} title="SLA estimado pelo front (prazo por prioridade)">
      <Icone />
      {v.texto(restanteMs)}
    </Badge>
  );
}
