import { AlertTriangle, BookOpen, CheckCircle2, Clock, Inbox, Timer, UserCog } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { RequerApi } from "@/components/layout/RequerApi";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/features/auth/context/useAuth";
import { useChamados } from "@/features/chamados/hooks/useChamados";
import { formatarDuracao, PRAZO_SLA_HORAS } from "@/features/chamados/lib/sla";
import { DistribuicaoStatus } from "../components/DistribuicaoStatus";
import { GraficoSemanal } from "../components/GraficoSemanal";
import { KpiCard } from "../components/KpiCard";
import { ListaChamadosCompacta } from "../components/ListaChamadosCompacta";
import { RankingClientes } from "../components/RankingClientes";
import { useMetricas } from "../hooks/useMetricas";

function saudacao() {
  const h = new Date().getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export default function DashboardPage() {
  const { usuario } = useAuth();
  const { chamados, carregando, erro } = useChamados();
  const m = useMetricas(chamados);
  const ehAtendente = usuario?.perfil === "atendente";
  const primeiroNome = usuario?.nome?.split(" ")[0] ?? "";

  return (
    <>
      <PageHeader
        titulo={`${saudacao()}, ${primeiroNome}!`}
        descricao={ehAtendente ? "Visão geral do atendimento e dos prazos de SLA." : "Acompanhe suas solicitações de suporte."}
        acoes={
          ehAtendente && (
            <Button asChild variant="outline">
              <Link to="/chamados?visao=kanban">Abrir fila em kanban</Link>
            </Button>
          )
        }
      />

      {erro && (
        <Alert variant="destructive" className="mb-4">
          <AlertTriangle />
          <AlertDescription>{erro}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titulo="Abertos"
          valor={m.porStatus.aberto}
          detalhe={`${m.porStatus.em_andamento} em andamento`}
          icone={Inbox}
          cor="var(--status-aberto)"
          para="/chamados?status=aberto"
          carregando={carregando}
        />
        <KpiCard
          titulo="SLA estourado"
          valor={m.slaEstourado}
          detalhe={`${m.slaEmRisco} em risco · ${m.percentualSla == null ? "—" : `${m.percentualSla}%`} cumprido nos resolvidos`}
          icone={AlertTriangle}
          cor="var(--status-sla)"
          para="/chamados?sla=estourado"
          carregando={carregando}
        />
        <KpiCard
          titulo="Tempo médio de resolução"
          valor={formatarDuracao(m.tempoMedioMs)}
          detalhe="Da abertura até ficar resolvido"
          icone={Timer}
          cor="var(--status-andamento)"
          carregando={carregando}
        />
        <KpiCard
          titulo="Resolvidos"
          valor={m.porStatus.resolvido}
          detalhe={`${m.total} chamados no total`}
          icone={CheckCircle2}
          cor="var(--status-resolvido)"
          para="/chamados?status=resolvido"
          carregando={carregando}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <GraficoSemanal dias={m.dias} semanas={m.semanas} />
        </div>
        <DistribuicaoStatus porStatus={m.porStatus} total={m.total} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>{ehAtendente ? "Precisam de atenção" : "Atualizações recentes"}</CardTitle>
              <CardDescription>
                {ehAtendente
                  ? `SLA estourado ou em risco (prazos: alta ${PRAZO_SLA_HORAS.alta}h, média ${PRAZO_SLA_HORAS.media}h, baixa ${PRAZO_SLA_HORAS.baixa}h)`
                  : "Seus chamados movimentados por último"}
              </CardDescription>
            </div>
            <Link to="/chamados" className="text-sm font-medium text-primary hover:underline">Ver todos</Link>
          </CardHeader>
          <CardContent>
            {ehAtendente ? (
              <ListaChamadosCompacta
                chamados={m.atencao.slice(0, 6).map((x) => x.chamado)}
                vazio="Nenhum chamado com SLA em risco. 🎉"
                mostrarSla
              />
            ) : (
              <ListaChamadosCompacta chamados={m.recentes} vazio="Você ainda não abriu chamados." />
            )}
          </CardContent>
        </Card>

        {ehAtendente ? (
          <div className="grid gap-4">
            <RankingClientes clientes={m.porCliente} />
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><UserCog className="size-4" /> Por técnico</CardTitle>
              </CardHeader>
              <CardContent>
                <RequerApi recurso="Chamados por técnico" endpoint="responsavel_id em /chamados" compacto />
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BookOpen className="size-4" /> Precisa de ajuda rápida?</CardTitle>
              <CardDescription>Muitas dúvidas já têm resposta na base de conhecimento.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild variant="outline" className="w-full"><Link to="/ajuda">Abrir base de conhecimento</Link></Button>
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="size-3.5" /> Tempo médio de resolução dos seus chamados: {formatarDuracao(m.tempoMedioMs)}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
