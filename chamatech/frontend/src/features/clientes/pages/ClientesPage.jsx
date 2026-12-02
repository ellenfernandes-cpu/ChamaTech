import { Building2, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { tempoRelativo } from "@/features/chamados/lib/formatadores";
import { iniciais } from "@/lib/utils";
import { useClientes } from "../hooks/useClientes";

export default function ClientesPage() {
  const { clientes, carregando } = useClientes();
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();

  const lista = useMemo(() => {
    const t = busca.trim().toLowerCase();
    return t ? clientes.filter((c) => c.nome.toLowerCase().includes(t)) : clientes;
  }, [clientes, busca]);

  return (
    <>
      <PageHeader
        titulo="Clientes"
        descricao="Solicitantes com chamados registrados. Contatos e ambiente ficam na ficha de cada cliente."
      />
      <div className="relative mb-4 w-full sm:w-80">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar cliente" className="pl-9" />
      </div>

      {carregando ? (
        <Skeleton className="h-80 rounded-xl" />
      ) : (
        <div className="vidro rounded-2xl border border-white/60 dark:border-white/10">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Cliente</TableHead>
                <TableHead className="text-right">Chamados</TableHead>
                <TableHead className="text-right">Abertos</TableHead>
                <TableHead className="text-right">Em andamento</TableHead>
                <TableHead className="text-right">Resolvidos</TableHead>
                <TableHead>SLA</TableHead>
                <TableHead>Última atividade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lista.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                    <Building2 className="mx-auto mb-2 size-6 opacity-50" />
                    Nenhum cliente encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                lista.map((c) => (
                  <TableRow key={c.nome} className="cursor-pointer" onClick={() => navigate(`/clientes/${encodeURIComponent(c.nome)}`)}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar><AvatarFallback>{iniciais(c.nome)}</AvatarFallback></Avatar>
                        <span className="font-medium">{c.nome}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold">{c.chamados.length}</TableCell>
                    <TableCell className="text-right">{c.abertos}</TableCell>
                    <TableCell className="text-right">{c.emAndamento}</TableCell>
                    <TableCell className="text-right">{c.resolvidos}</TableCell>
                    <TableCell>
                      {c.slaEstourado > 0 ? (
                        <Badge variant="outline" className="border-status-sla/25 bg-status-sla/10 text-status-sla">{c.slaEstourado} estourado(s)</Badge>
                      ) : (
                        <Badge variant="outline" className="border-status-resolvido/20 bg-status-resolvido/10 text-status-resolvido">Em dia</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{tempoRelativo(c.ultimo)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
