import { Columns3, RefreshCw, Rows3 } from "lucide-react";
import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/features/auth/context/useAuth";
import { ChamadosKanban } from "../components/ChamadosKanban";
import { ChamadosTabela } from "../components/ChamadosTabela";
import { FiltrosChamados } from "../components/FiltrosChamados";
import { useAlterarStatus } from "../hooks/useAlterarStatus";
import { useChamados } from "../hooks/useChamados";
import { situacaoSla } from "../lib/sla";

const CAMPOS = ["busca", "status", "prioridade", "sla", "cliente", "visao"];

export default function FilaChamadosPage() {
  const { usuario } = useAuth();
  const ehAtendente = usuario?.perfil === "atendente";
  const { chamados, carregando, erro, recarregar } = useChamados();
  const alterarStatus = useAlterarStatus();
  const [params, setParams] = useSearchParams();

  // Filtros ficam na URL: dá para compartilhar o link e voltar com o navegador.
  const filtros = Object.fromEntries(CAMPOS.map((c) => [c, params.get(c) ?? ""]));
  const visao = filtros.visao || "tabela";

  const mudarFiltros = useCallback(
    (novos) => {
      setParams(
        (atual) => {
          const p = new URLSearchParams(atual);
          for (const [k, v] of Object.entries(novos)) v ? p.set(k, v) : p.delete(k);
          return p;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  const clientes = useMemo(() => [...new Set(chamados.map((c) => c.usuarioNome))].sort(), [chamados]);

  const filtrados = useMemo(() => {
    const termo = filtros.busca.trim().toLowerCase();
    return chamados.filter((c) => {
      if (termo && ![c.codigo, c.titulo, c.usuarioNome, c.descricao].some((v) => v?.toLowerCase().includes(termo))) return false;
      if (filtros.status && c.status !== filtros.status) return false;
      if (filtros.prioridade && c.prioridade !== filtros.prioridade) return false;
      if (filtros.cliente && c.usuarioNome !== filtros.cliente) return false;
      if (filtros.sla && situacaoSla(c).situacao !== filtros.sla) return false;
      return true;
    });
  }, [chamados, filtros.busca, filtros.status, filtros.prioridade, filtros.cliente, filtros.sla]);

  const aoAlterarStatus = useCallback((id, status) => alterarStatus(id, status).catch(() => {}), [alterarStatus]);

  return (
    <>
      <PageHeader
        titulo={ehAtendente ? "Fila de chamados" : "Meus chamados"}
        descricao={
          ehAtendente
            ? "Filtre, priorize e mova os chamados entre as etapas do atendimento."
            : "Acompanhe o andamento das suas solicitações."
        }
        acoes={
          <Button variant="outline" size="icon" onClick={recarregar} aria-label="Atualizar lista">
            <RefreshCw />
          </Button>
        }
      />

      {erro && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{erro}</AlertDescription>
        </Alert>
      )}

      <Tabs value={visao} onValueChange={(v) => mudarFiltros({ visao: v === "tabela" ? "" : v })} className="gap-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <FiltrosChamados filtros={filtros} aoMudar={mudarFiltros} clientes={clientes} mostrarCliente={ehAtendente} />
          <TabsList>
            <TabsTrigger value="tabela"><Rows3 /> Tabela</TabsTrigger>
            <TabsTrigger value="kanban"><Columns3 /> Kanban</TabsTrigger>
          </TabsList>
        </div>

        {carregando ? (
          <Skeleton className="h-96 w-full rounded-xl" />
        ) : (
          <>
            <TabsContent value="tabela">
              <ChamadosTabela chamados={filtrados} ehAtendente={ehAtendente} aoAlterarStatus={aoAlterarStatus} />
            </TabsContent>
            <TabsContent value="kanban">
              {!ehAtendente && (
                <p className="mb-3 text-xs text-muted-foreground">Somente a equipe de suporte pode mover os chamados entre etapas.</p>
              )}
              <ChamadosKanban chamados={filtrados} podeMover={ehAtendente} aoAlterarStatus={aoAlterarStatus} />
            </TabsContent>
          </>
        )}
      </Tabs>
    </>
  );
}
