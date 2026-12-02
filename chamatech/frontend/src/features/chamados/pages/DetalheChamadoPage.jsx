import { ArrowLeft, History, MessagesSquare, Paperclip, Send } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { RequerApi } from "@/components/layout/RequerApi";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/features/auth/context/useAuth";
import { chamadosApi } from "../api/chamados";
import { PrioridadeBadge, SlaBadge, StatusBadge } from "../components/Badges";
import { montarEventos, Timeline } from "../components/Timeline";
import { useChamadoDetalhe } from "../hooks/useChamadoDetalhe";
import { useChamados } from "../hooks/useChamados";
import { formatarDataHora } from "../lib/formatadores";
import { PRAZO_SLA_HORAS, prazoSla } from "../lib/sla";
import { ORDEM_STATUS, STATUS } from "../types";

function Info({ rotulo, children }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="text-muted-foreground">{rotulo}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}

export default function DetalheChamadoPage() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const ehAtendente = usuario?.perfil === "atendente";
  const { substituir } = useChamados();
  const { chamado, setChamado, comentarios, recarregarComentarios, carregando, erro } = useChamadoDetalhe(id);

  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erroAcao, setErroAcao] = useState("");

  async function enviarComentario(e) {
    e.preventDefault();
    setErroAcao("");
    setEnviando(true);
    try {
      await chamadosApi.adicionarComentario(id, texto);
      await recarregarComentarios();
      setTexto("");
      toast.success("Comentário enviado");
    } catch (err) {
      setErroAcao(err.message);
    } finally {
      setEnviando(false);
    }
  }

  async function mudarStatus(status) {
    setErroAcao("");
    try {
      const atualizado = await chamadosApi.alterarStatus(id, status);
      setChamado(atualizado);
      substituir(atualizado);
      toast.success(`Status alterado para ${STATUS[status].label}`);
    } catch (err) {
      setErroAcao(err.message);
    }
  }

  if (carregando) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-80" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (erro || !chamado) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-10 text-center">
        <Alert variant="destructive"><AlertDescription>{erro || "Chamado não encontrado."}</AlertDescription></Alert>
        <Button asChild variant="outline"><Link to="/chamados"><ArrowLeft /> Voltar aos chamados</Link></Button>
      </div>
    );
  }

  const eventos = montarEventos(chamado, comentarios);

  return (
    <>
      <div className="mb-6">
        <Link to="/chamados" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Voltar
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm text-muted-foreground">{chamado.codigo}</span>
          <StatusBadge status={chamado.status} />
          <PrioridadeBadge prioridade={chamado.prioridade} />
          <SlaBadge chamado={chamado} />
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{chamado.titulo}</h1>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Tabs defaultValue="conversa" className="gap-0">
            <div className="border-b px-5 pt-4 pb-3">
              <TabsList>
                <TabsTrigger value="conversa"><MessagesSquare /> Conversa <span className="text-xs text-muted-foreground">({comentarios.length})</span></TabsTrigger>
                <TabsTrigger value="anexos"><Paperclip /> Anexos</TabsTrigger>
                <TabsTrigger value="historico"><History /> Histórico</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="conversa" className="p-5">
              <Timeline eventos={eventos} />
              <Separator className="my-6" />
              <form onSubmit={enviarComentario} className="space-y-3">
                <Label htmlFor="comentario">Responder</Label>
                <Textarea
                  id="comentario"
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder="Escreva uma mensagem…"
                  rows={4}
                  maxLength={2000}
                  required
                />
                {erroAcao && <Alert variant="destructive"><AlertDescription>{erroAcao}</AlertDescription></Alert>}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">{texto.length}/2000</span>
                  <Button type="submit" disabled={enviando || !texto.trim()}>
                    <Send /> {enviando ? "Enviando…" : "Enviar comentário"}
                  </Button>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="anexos" className="p-5">
              <RequerApi recurso="Anexos do chamado" endpoint="POST /chamados/{id}/anexos" />
            </TabsContent>

            <TabsContent value="historico" className="p-5">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Evento</TableHead>
                    <TableHead>Por</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {eventos.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="text-muted-foreground">{formatarDataHora(e.quando)}</TableCell>
                      <TableCell>{e.tipo === "abertura" ? "Chamado aberto" : e.tipo === "comentario" ? "Comentário" : e.titulo}</TableCell>
                      <TableCell>{e.autor ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <p className="mt-3 text-xs text-muted-foreground">
                A API registra só o status atual e a última atualização. O histórico completo de mudanças precisa de um endpoint de auditoria.
              </p>
            </TabsContent>
          </Tabs>
        </Card>

        <div className="space-y-4 lg:sticky lg:top-20">
          {ehAtendente && (
            <Card>
              <CardHeader><CardTitle>Atendimento</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={chamado.status} onValueChange={mudarStatus}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ORDEM_STATUS.map((s) => (
                        <SelectItem key={s} value={s}>{STATUS[s].label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground">Técnico responsável</Label>
                  <Select disabled>
                    <SelectTrigger><SelectValue placeholder="Não atribuído" /></SelectTrigger>
                    <SelectContent />
                  </Select>
                  <p className="text-xs text-muted-foreground">Atribuição requer API (responsável no chamado).</p>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>Detalhes</CardTitle></CardHeader>
            <CardContent className="divide-y">
              <Info rotulo="Solicitante">
                {ehAtendente ? (
                  <Link className="text-primary hover:underline" to={`/clientes/${encodeURIComponent(chamado.usuarioNome)}`}>
                    {chamado.usuarioNome}
                  </Link>
                ) : (
                  chamado.usuarioNome
                )}
              </Info>
              <Info rotulo="Prioridade"><PrioridadeBadge prioridade={chamado.prioridade} /></Info>
              <Info rotulo="Aberto em">{formatarDataHora(chamado.criadoEm)}</Info>
              <Info rotulo="Atualizado em">{formatarDataHora(chamado.atualizadoEm)}</Info>
              <Info rotulo={`Prazo SLA (${PRAZO_SLA_HORAS[chamado.prioridade] ?? 24}h)`}>{formatarDataHora(prazoSla(chamado))}</Info>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
