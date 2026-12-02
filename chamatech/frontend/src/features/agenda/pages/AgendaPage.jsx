import { AlarmClock, ChevronLeft, ChevronRight, MapPin, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { FormularioRapido } from "@/components/layout/FormularioRapido";
import { PageHeader } from "@/components/layout/PageHeader";
import { RequerApi } from "@/components/layout/RequerApi";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useChamaAI } from "@/features/chama-ai/hooks/useChamaAI";
import { useRecurso } from "@/lib/useRecurso";
import { cn } from "@/lib/utils";

const DIAS = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
const chave = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const hora = (iso) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export default function AgendaPage() {
  const { itens: eventos, erro, criar, remover } = useRecurso("/agenda");
  const { lembretes } = useChamaAI();
  const [mes, setMes] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [diaSel, setDiaSel] = useState(() => chave(new Date()));

  const porDia = useMemo(() => {
    const mapa = new Map();
    const add = (d, item) => mapa.set(chave(d), [...(mapa.get(chave(d)) ?? []), item]);
    eventos.forEach((e) => add(new Date(e.inicio), { ...e, tipo: "evento", quando: e.inicio }));
    lembretes.filter((l) => l.quando && !l.concluido).forEach((l) => add(new Date(l.quando), { ...l, tipo: "lembrete", titulo: l.texto }));
    mapa.forEach((l) => l.sort((a, b) => new Date(a.quando) - new Date(b.quando)));
    return mapa;
  }, [eventos, lembretes]);

  const celulas = useMemo(() => {
    const inicio = new Date(mes);
    inicio.setDate(1 - ((mes.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i));
  }, [mes]);

  const hojeK = chave(new Date());
  const doDia = porDia.get(diaSel) ?? [];

  return (
    <>
      <PageHeader titulo="Agenda" descricao="Visitas, reuniões e seus lembretes do Chama.AI no mesmo calendário." />
      <div className="mb-4">
        <FormularioRapido
          titulo="Novo compromisso"
          aoSalvar={(d) => criar(d, "Compromisso agendado")}
          campos={[
            { nome: "titulo", rotulo: "Título", obrigatorio: true },
            { nome: "inicio", rotulo: "Início", tipo: "datetime-local", obrigatorio: true },
            { nome: "fim", rotulo: "Fim", tipo: "datetime-local" },
            { nome: "local", rotulo: "Local" },
          ]}
        />
      </div>
      {erro && <Alert variant="destructive" className="mb-4"><AlertDescription>{erro}</AlertDescription></Alert>}
      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="capitalize">{mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</CardTitle>
            <div className="flex gap-1">
              <Button variant="outline" size="icon" className="size-8" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))} aria-label="Mês anterior"><ChevronLeft /></Button>
              <Button variant="outline" size="sm" onClick={() => { const h = new Date(); setMes(new Date(h.getFullYear(), h.getMonth(), 1)); setDiaSel(hojeK); }}>Hoje</Button>
              <Button variant="outline" size="icon" className="size-8" onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))} aria-label="Próximo mês"><ChevronRight /></Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground uppercase">{DIAS.map((d) => <div key={d} className="py-1">{d}</div>)}</div>
            <div className="grid grid-cols-7 gap-1">
              {celulas.map((d) => {
                const k = chave(d);
                const itens = porDia.get(k) ?? [];
                return (
                  <button
                    key={k}
                    onClick={() => setDiaSel(k)}
                    className={cn(
                      "flex min-h-20 cursor-pointer flex-col items-stretch rounded-lg border border-transparent p-1.5 text-left text-xs transition-colors hover:bg-accent",
                      d.getMonth() !== mes.getMonth() && "opacity-40",
                      k === diaSel && "border-primary bg-secondary/50",
                    )}
                  >
                    <span className={cn("mb-1 flex size-6 items-center justify-center rounded-full font-medium", k === hojeK && "bg-primary text-white")}>{d.getDate()}</span>
                    {itens.slice(0, 2).map((i) => (
                      <span key={`${i.tipo}-${i.id}`} className={cn("mb-0.5 truncate rounded px-1 py-0.5 text-[10px]", i.tipo === "evento" ? "bg-primary/15 text-primary" : "bg-amber-500/15 text-amber-700 dark:text-amber-400")}>{i.titulo}</span>
                    ))}
                    {itens.length > 2 && <span className="text-[10px] text-muted-foreground">+{itens.length - 2}</span>}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>{new Date(...diaSel.split("-").map(Number)).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}</CardTitle></CardHeader>
            <CardContent>
              {doDia.length === 0 ? <p className="text-sm text-muted-foreground">Nada neste dia.</p> : (
                <ul className="space-y-2">
                  {doDia.map((i) => (
                    <li key={`${i.tipo}-${i.id}`} className="group flex items-start gap-2.5 rounded-xl border border-white/60 bg-white/50 p-2.5 dark:border-white/10 dark:bg-white/5">
                      <span className="w-11 shrink-0 text-xs font-semibold text-primary">{hora(i.quando)}</span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-sm font-medium">{i.tipo === "lembrete" && <AlarmClock className="size-3.5 text-amber-600" />}{i.titulo}</p>
                        {i.local && <p className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" />{i.local}</p>}
                      </div>
                      {i.tipo === "evento" && <button onClick={() => remover(i.id)} className="cursor-pointer text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive" aria-label="Remover"><Trash2 className="size-3.5" /></button>}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Outlook</CardTitle></CardHeader>
            <CardContent>
              <RequerApi recurso="Sincronizar com o Outlook" endpoint="Microsoft Graph /me/events (app registrado no Entra ID)" compacto />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
