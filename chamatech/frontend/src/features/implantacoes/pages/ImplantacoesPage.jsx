import { CalendarClock, Trash2, User } from "lucide-react";
import { useState } from "react";
import { FormularioRapido } from "@/components/layout/FormularioRapido";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { formatarData } from "@/features/chamados/lib/formatadores";
import { useRecurso } from "@/lib/useRecurso";
import { cn } from "@/lib/utils";

const ETAPAS = [
  { valor: "planejamento", rotulo: "Planejamento", cor: "#94a3b8" },
  { valor: "execucao", rotulo: "Execução", cor: "#f97316" },
  { valor: "validacao", rotulo: "Validação", cor: "#f59e0b" },
  { valor: "concluido", rotulo: "Concluído", cor: "#16a34a" },
];

export default function ImplantacoesPage() {
  const { itens, erro, criar, atualizar, remover, setItens } = useRecurso("/implantacoes");
  const [arrastando, setArrastando] = useState(null);

  function soltar(etapa) {
    if (!arrastando || arrastando.etapa === etapa) return;
    setItens((l) => l.map((i) => (i.id === arrastando.id ? { ...i, etapa } : i)));
    atualizar(arrastando.id, { etapa }).catch(() => {});
    setArrastando(null);
  }

  return (
    <>
      <PageHeader titulo="Projetos e implantações" descricao="Acompanhe cada implantação por etapa. Arraste os cards entre as colunas." />
      <div className="mb-4">
        <FormularioRapido
          titulo="Nova implantação"
          aoSalvar={(d) => criar(d, "Implantação criada")}
          campos={[
            { nome: "titulo", rotulo: "Projeto", obrigatorio: true },
            { nome: "cliente", rotulo: "Cliente", obrigatorio: true },
            { nome: "responsavel", rotulo: "Responsável" },
            { nome: "prazo", rotulo: "Prazo", tipo: "date" },
            { nome: "descricao", rotulo: "Descrição", tipo: "textarea", largura: "total" },
          ]}
        />
      </div>
      {erro && <Alert variant="destructive" className="mb-4"><AlertDescription>{erro}</AlertDescription></Alert>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {ETAPAS.map((e) => {
          const lista = itens.filter((i) => i.etapa === e.valor);
          return (
            <section key={e.valor} onDragOver={(ev) => ev.preventDefault()} onDrop={() => soltar(e.valor)} className="flex min-h-72 flex-col rounded-2xl border bg-muted/50 backdrop-blur">
              <header className="flex items-center gap-2 border-b px-4 py-3">
                <span className="size-2.5 rounded-full" style={{ background: e.cor }} />
                <h3 className="text-sm font-semibold">{e.rotulo}</h3>
                <span className="ml-auto rounded-full bg-card px-2 text-xs text-muted-foreground">{lista.length}</span>
              </header>
              <div className="flex-1 space-y-2.5 p-3">
                {lista.map((i) => (
                  <article key={i.id} draggable onDragStart={() => setArrastando(i)} className={cn("vidro group cursor-grab rounded-xl border border-white/60 p-3 dark:border-white/10", arrastando?.id === i.id && "opacity-50")}>
                    <div className="flex items-start gap-2">
                      <p className="flex-1 text-sm font-semibold">{i.titulo}</p>
                      <button onClick={() => remover(i.id)} className="cursor-pointer text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive" aria-label="Remover"><Trash2 className="size-3.5" /></button>
                    </div>
                    <p className="text-xs font-medium text-primary">{i.cliente}</p>
                    {i.descricao && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{i.descricao}</p>}
                    <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
                      {i.responsavel && <span className="flex items-center gap-1"><User className="size-3" />{i.responsavel}</span>}
                      {i.prazo && <span className="flex items-center gap-1"><CalendarClock className="size-3" />{formatarData(i.prazo)}</span>}
                    </div>
                  </article>
                ))}
                {lista.length === 0 && <p className="py-8 text-center text-xs text-muted-foreground">Arraste para cá</p>}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
