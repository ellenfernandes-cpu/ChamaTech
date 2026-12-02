import { AlarmClock, BookOpen, FilePenLine, Pin, Ticket } from "lucide-react";
import { Link } from "react-router-dom";
import { PrioridadeBadge, StatusBadge } from "@/features/chamados/components/Badges";
import { formatarDataHora } from "@/features/chamados/lib/formatadores";

function Caixa({ icone: Icone, children, para }) {
  const conteudo = (
    <div className="flex items-start gap-2.5 rounded-xl border border-primary/15 bg-white/70 p-2.5 text-sm dark:bg-white/5">
      <Icone className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
  return para ? <Link to={para} className="block transition-transform hover:-translate-y-0.5">{conteudo}</Link> : conteudo;
}

// Transforma as ações devolvidas pela IA em cartões clicáveis.
export function AcaoCard({ acao }) {
  switch (acao.tipo) {
    case "lembrete":
      return (
        <Caixa icone={acao.quando ? AlarmClock : Pin} para="/assistente-ia">
          <p className="font-medium">{acao.texto}</p>
          <p className="text-xs text-muted-foreground">{acao.quando ? formatarDataHora(acao.quando) : "Anotação importante"}</p>
        </Caixa>
      );
    case "chamado":
      return (
        <Caixa icone={Ticket} para={`/chamado/${acao.id}`}>
          <p className="truncate font-medium"><span className="font-mono text-xs text-muted-foreground">{acao.codigo}</span> {acao.titulo}</p>
          <div className="mt-1 flex gap-1.5"><StatusBadge status={acao.status} /><PrioridadeBadge prioridade={acao.prioridade} /></div>
        </Caixa>
      );
    case "fila":
      return (
        <div className="space-y-1.5">
          {acao.itens.map((c, i) => (
            <Link key={c.id} to={`/chamado/${c.id}`} className="flex items-center gap-2 rounded-lg border border-primary/10 bg-white/70 px-2.5 py-1.5 text-sm hover:border-primary/40 dark:bg-white/5">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">{i + 1}</span>
              <span className="font-mono text-xs text-muted-foreground">{c.codigo}</span>
              <span className="min-w-0 flex-1 truncate">{c.titulo}</span>
              <span className={c.horas_sla < 0 ? "text-xs font-medium text-status-sla" : "text-xs text-muted-foreground"}>
                {c.horas_sla < 0 ? "SLA estourado" : `${Math.round(c.horas_sla)}h`}
              </span>
            </Link>
          ))}
        </div>
      );
    case "artigo":
      return (
        <Caixa icone={BookOpen} para="/ajuda">
          <p className="font-medium">{acao.pergunta}</p>
          <p className="text-xs text-muted-foreground">{acao.categoria} · abrir na base de conhecimento</p>
        </Caixa>
      );
    case "sugestao":
      return (
        <Caixa icone={FilePenLine} para="/ajuda?aba=sugestoes">
          <p className="font-medium">Rascunho de artigo criado</p>
          <p className="text-xs text-muted-foreground">“{acao.pergunta}” · aguardando revisão da equipe</p>
        </Caixa>
      );
    default:
      return null;
  }
}
