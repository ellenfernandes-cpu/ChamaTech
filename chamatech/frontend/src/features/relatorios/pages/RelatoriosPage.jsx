import { Printer } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PrioridadeBadge, SlaBadge, StatusBadge } from "@/features/chamados/components/Badges";
import { useChamados } from "@/features/chamados/hooks/useChamados";
import { formatarData } from "@/features/chamados/lib/formatadores";
import { formatarDuracao } from "@/features/chamados/lib/sla";
import { useMetricas } from "@/features/dashboard/hooks/useMetricas";

const mesAtual = () => new Date().toISOString().slice(0, 7);

// Relatório mensal. "Baixar PDF" usa a impressão do navegador (Salvar como PDF).
export default function RelatoriosPage() {
  const { chamados } = useChamados();
  const [mes, setMes] = useState(mesAtual);
  const [cliente, setCliente] = useState("");
  const clientes = useMemo(() => [...new Set(chamados.map((c) => c.usuarioNome))].sort(), [chamados]);

  const doMes = useMemo(
    () => chamados.filter((c) => c.criadoEm.slice(0, 7) === mes && (!cliente || c.usuarioNome === cliente)),
    [chamados, mes, cliente]
  );
  const m = useMetricas(doMes);
  const [ano, mm] = mes.split("-").map(Number);
  const nomeMes = new Date(ano, mm - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

  const linhas = [
    ["Chamados abertos no mês", m.total],
    ["Resolvidos", m.porStatus.resolvido],
    ["Pendentes", m.pendentes],
    ["SLA cumprido (resolvidos)", m.percentualSla == null ? "—" : `${m.percentualSla}%`],
    ["SLA estourado (pendentes)", m.slaEstourado],
    ["Tempo médio de resolução", formatarDuracao(m.tempoMedioMs)],
  ];

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          titulo="Relatórios mensais"
          descricao="Escolha o mês e o cliente. O PDF sai pelo “Salvar como PDF” da impressão."
          acoes={<Button onClick={() => window.print()}><Printer /> Baixar PDF</Button>}
        />
        <div className="mb-4 flex flex-wrap gap-2">
          <Input type="month" value={mes} onChange={(e) => setMes(e.target.value)} className="w-44" />
          <select value={cliente} onChange={(e) => setCliente(e.target.value)} className="h-9 rounded-md border border-input bg-card px-3 text-sm">
            <option value="">Todos os clientes</option>
            {clientes.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <Card className="print:border-0 print:shadow-none">
        <CardHeader className="flex-row items-center gap-4 space-y-0 border-b">
          <img src="/brand/chamatech-logo.png" alt="ChamaTech" className="h-10" />
          <div className="ml-auto text-right">
            <CardTitle className="capitalize">Relatório de {nomeMes}</CardTitle>
            <p className="text-sm text-muted-foreground">{cliente || "Todos os clientes"} · gerado em {formatarData(new Date())}</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-5">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {linhas.map(([r, v]) => (
              <div key={r} className="rounded-xl border bg-white/50 p-3 dark:bg-white/5">
                <p className="text-xs text-muted-foreground">{r}</p>
                <p className="text-2xl font-bold">{v}</p>
              </div>
            ))}
          </div>
          {!cliente && m.porCliente.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold">Por cliente</h3>
              <Table>
                <TableHeader><TableRow><TableHead>Cliente</TableHead><TableHead className="text-right">Chamados</TableHead><TableHead className="text-right">Pendentes</TableHead></TableRow></TableHeader>
                <TableBody>{m.porCliente.map((c) => <TableRow key={c.nome}><TableCell>{c.nome}</TableCell><TableCell className="text-right">{c.total}</TableCell><TableCell className="text-right">{c.pendentes}</TableCell></TableRow>)}</TableBody>
              </Table>
            </div>
          )}
          <div>
            <h3 className="mb-2 font-semibold">Chamados do período</h3>
            {doMes.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum chamado aberto neste mês.</p> : (
              <Table>
                <TableHeader><TableRow><TableHead>Código</TableHead><TableHead>Chamado</TableHead><TableHead>Abertura</TableHead><TableHead>Status</TableHead><TableHead>Prioridade</TableHead><TableHead>SLA</TableHead></TableRow></TableHeader>
                <TableBody>
                  {doMes.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono text-xs">{c.codigo}</TableCell>
                      <TableCell className="max-w-64 truncate">{c.titulo}<p className="text-xs text-muted-foreground">{c.usuarioNome}</p></TableCell>
                      <TableCell>{formatarData(c.criadoEm)}</TableCell>
                      <TableCell><StatusBadge status={c.status} /></TableCell>
                      <TableCell><PrioridadeBadge prioridade={c.prioridade} /></TableCell>
                      <TableCell><SlaBadge chamado={c} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
