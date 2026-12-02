import { ArrowLeft, CheckCircle2, Contact, Inbox, Server, Timer } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { RequerApi } from "@/components/layout/RequerApi";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChamadosTabela } from "@/features/chamados/components/ChamadosTabela";
import { useAlterarStatus } from "@/features/chamados/hooks/useAlterarStatus";
import { duracaoResolucaoMs, formatarDuracao } from "@/features/chamados/lib/sla";
import { KpiCard } from "@/features/dashboard/components/KpiCard";
import { iniciais } from "@/lib/utils";
import { useClientes } from "../hooks/useClientes";

export default function ClienteFichaPage() {
  const { nome } = useParams();
  const { clientes, carregando } = useClientes();
  const alterarStatus = useAlterarStatus();
  const cliente = clientes.find((c) => c.nome === nome);

  if (carregando) return <Skeleton className="h-96 rounded-xl" />;

  if (!cliente) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-muted-foreground">Cliente “{nome}” não encontrado.</p>
        <Button asChild variant="outline"><Link to="/clientes"><ArrowLeft /> Voltar para clientes</Link></Button>
      </div>
    );
  }

  const duracoes = cliente.chamados.map(duracaoResolucaoMs).filter((d) => d != null);
  const tempoMedio = duracoes.length ? duracoes.reduce((a, b) => a + b, 0) / duracoes.length : null;

  return (
    <>
      <Link to="/clientes" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Clientes
      </Link>
      <div className="mb-6 flex items-center gap-4">
        <Avatar className="size-14"><AvatarFallback className="text-lg">{iniciais(cliente.nome)}</AvatarFallback></Avatar>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{cliente.nome}</h1>
          <p className="text-sm text-muted-foreground">{cliente.chamados.length} chamados registrados</p>
        </div>
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard titulo="Abertos" valor={cliente.abertos} icone={Inbox} cor="var(--status-aberto)" />
        <KpiCard titulo="Em andamento" valor={cliente.emAndamento} icone={Timer} cor="var(--status-andamento)" />
        <KpiCard titulo="Resolvidos" valor={cliente.resolvidos} icone={CheckCircle2} cor="var(--status-resolvido)" />
        <KpiCard titulo="Tempo médio" valor={formatarDuracao(tempoMedio)} detalhe={`${cliente.slaEstourado} com SLA estourado`} icone={Timer} cor="var(--primary)" />
      </div>

      <Tabs defaultValue="chamados">
        <TabsList>
          <TabsTrigger value="chamados"><Inbox /> Chamados</TabsTrigger>
          <TabsTrigger value="contatos"><Contact /> Contatos</TabsTrigger>
          <TabsTrigger value="ambiente"><Server /> Ambiente</TabsTrigger>
        </TabsList>
        <TabsContent value="chamados">
          <ChamadosTabela chamados={cliente.chamados} ehAtendente aoAlterarStatus={(id, s) => alterarStatus(id, s).catch(() => {})} />
        </TabsContent>
        <TabsContent value="contatos">
          <Card>
            <CardHeader><CardTitle>Contatos</CardTitle></CardHeader>
            <CardContent><RequerApi recurso="Contatos do cliente" endpoint="GET /clientes/{id}/contatos" /></CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="ambiente">
          <Card>
            <CardHeader><CardTitle>Ambiente</CardTitle></CardHeader>
            <CardContent>
              <RequerApi recurso="Ambiente (servidores, versões, acessos)" endpoint="GET /clientes/{id}/ambiente" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
