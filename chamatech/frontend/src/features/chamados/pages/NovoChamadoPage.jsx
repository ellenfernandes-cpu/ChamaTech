import { ArrowLeft, BookOpen, Send } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { RequerApi } from "@/components/layout/RequerApi";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { chamadosApi } from "../api/chamados";
import { useChamados } from "../hooks/useChamados";
import { PRAZO_SLA_HORAS } from "../lib/sla";
import { PRIORIDADE } from "../types";

const DESCRICAO_PRIORIDADE = {
  baixa: "Dúvida ou ajuste que não impede o trabalho",
  media: "Atrapalha, mas existe alternativa",
  alta: "Sistema parado ou muitas pessoas afetadas",
};

export default function NovoChamadoPage() {
  const navigate = useNavigate();
  const { substituir } = useChamados();
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [prioridade, setPrioridade] = useState("media");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      const criado = await chamadosApi.criar({ titulo, descricao, prioridade });
      substituir(criado);
      toast.success(`Chamado ${criado.codigo} aberto`);
      navigate(`/chamado/${criado.id}`);
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <PageHeader
        titulo="Novo chamado"
        descricao="Descreva o problema. Quanto mais detalhes, mais rápido conseguimos ajudar."
        acoes={<Button asChild variant="ghost"><Link to="/chamados"><ArrowLeft /> Cancelar</Link></Button>}
      />
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="pt-5">
            <form onSubmit={enviar} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="titulo">Título</Label>
                <Input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Erro ao acessar o sistema interno" minLength={3} maxLength={200} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Textarea id="descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="O que aconteceu, quando começou e o que você já tentou" rows={7} minLength={5} required />
              </div>
              <fieldset className="space-y-2">
                <legend className="mb-2 text-sm font-medium">Prioridade</legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {Object.entries(PRIORIDADE).reverse().map(([valor, p]) => (
                    <label
                      key={valor}
                      className={cn(
                        "cursor-pointer rounded-lg border p-3 transition-colors hover:bg-muted/50",
                        prioridade === valor && "border-primary bg-secondary/40 ring-1 ring-primary"
                      )}
                    >
                      <input type="radio" name="prioridade" value={valor} checked={prioridade === valor} onChange={() => setPrioridade(valor)} className="sr-only" />
                      <p className="text-sm font-semibold">{p.label}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{DESCRICAO_PRIORIDADE[valor]}</p>
                      <p className="mt-1.5 text-[11px] font-medium text-primary">SLA {PRAZO_SLA_HORAS[valor]}h</p>
                    </label>
                  ))}
                </div>
              </fieldset>
              <RequerApi recurso="Anexar arquivos" endpoint="POST /chamados/{id}/anexos" compacto />
              {erro && <Alert variant="destructive"><AlertDescription>{erro}</AlertDescription></Alert>}
              <div className="flex justify-end">
                <Button type="submit" disabled={enviando}><Send /> {enviando ? "Enviando…" : "Abrir chamado"}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BookOpen className="size-4" /> Antes de abrir</CardTitle>
            <CardDescription>Veja se a sua dúvida já tem resposta na base de conhecimento.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full"><Link to="/ajuda">Consultar base de conhecimento</Link></Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
