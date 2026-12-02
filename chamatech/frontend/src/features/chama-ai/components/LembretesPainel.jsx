import { AlarmClock, Check, Pin, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatarDataHora } from "@/features/chamados/lib/formatadores";
import { cn } from "@/lib/utils";
import { chamaAiApi } from "../api/chamaAi";
import { useChamaAI } from "../hooks/useChamaAI";

export function LembretesPainel() {
  const { lembretes, carregarLembretes } = useChamaAI();
  const [texto, setTexto] = useState("");
  const [quando, setQuando] = useState("");

  async function acao(fn) {
    try {
      await fn();
      carregarLembretes();
    } catch (e) {
      toast.error(e.message);
    }
  }

  function criar(e) {
    e.preventDefault();
    if (!texto.trim()) return;
    acao(() => chamaAiApi.criarLembrete({ texto, quando: quando ? new Date(quando).toISOString() : null }));
    setTexto("");
    setQuando("");
  }

  const pendentes = lembretes.filter((l) => !l.concluido);
  const importantes = pendentes.filter((l) => !l.quando);
  const agendados = pendentes.filter((l) => l.quando);

  function Item({ l }) {
    const vencido = l.quando && new Date(l.quando) < new Date();
    return (
      <li className="group flex items-start gap-2.5 rounded-xl border border-white/60 bg-white/50 p-2.5 dark:border-white/10 dark:bg-white/5">
        {l.quando ? <AlarmClock className={cn("mt-0.5 size-4 shrink-0", vencido ? "text-status-sla" : "text-primary")} /> : <Pin className="mt-0.5 size-4 shrink-0 text-primary" />}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{l.texto}</p>
          {l.quando && <p className={cn("text-xs", vencido ? "text-status-sla" : "text-muted-foreground")}>{formatarDataHora(l.quando)}</p>}
        </div>
        <button onClick={() => acao(() => chamaAiApi.atualizarLembrete(l.id, { concluido: true }))} className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-status-resolvido/10 hover:text-status-resolvido" aria-label="Concluir"><Check className="size-4" /></button>
        <button onClick={() => acao(() => chamaAiApi.removerLembrete(l.id))} className="cursor-pointer rounded p-1 text-muted-foreground opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive" aria-label="Remover"><Trash2 className="size-4" /></button>
      </li>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lembretes e coisas importantes</CardTitle>
        <CardDescription>Peça no chat ou adicione aqui. O Chama.AI avisa na hora certa.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={criar} className="space-y-2">
          <Input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="O que eu devo lembrar?" />
          <div className="flex gap-2">
            <Input type="datetime-local" value={quando} onChange={(e) => setQuando(e.target.value)} className="flex-1" aria-label="Quando (vazio = importante)" />
            <Button type="submit" size="icon" aria-label="Adicionar"><Plus /></Button>
          </div>
          <p className="text-[11px] text-muted-foreground">Sem data, vira uma anotação importante fixada.</p>
        </form>
        {importantes.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">📌 Importantes</p>
            <ul className="space-y-1.5">{importantes.map((l) => <Item key={l.id} l={l} />)}</ul>
          </div>
        )}
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">⏰ Agendados</p>
          {agendados.length ? <ul className="space-y-1.5">{agendados.map((l) => <Item key={l.id} l={l} />)}</ul> : <p className="text-sm text-muted-foreground">Nenhum lembrete agendado.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
