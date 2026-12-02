import { GraduationCap, Trash2 } from "lucide-react";
import { FormularioRapido } from "@/components/layout/FormularioRapido";
import { PageHeader } from "@/components/layout/PageHeader";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatarDataHora } from "@/features/chamados/lib/formatadores";
import { useRecurso } from "@/lib/useRecurso";

const STATUS = {
  agendado: { rotulo: "Agendado", classe: "border-status-aberto/20 bg-status-aberto/10 text-status-aberto" },
  realizado: { rotulo: "Realizado", classe: "border-status-resolvido/20 bg-status-resolvido/10 text-status-resolvido" },
  cancelado: { rotulo: "Cancelado", classe: "text-muted-foreground" },
};

export default function TreinamentosPage() {
  const { itens, erro, criar, atualizar, remover } = useRecurso("/treinamentos");

  return (
    <>
      <PageHeader titulo="Treinamentos" descricao="Turmas para clientes e equipe: data, instrutor e participantes." />
      <div className="mb-4">
        <FormularioRapido
          titulo="Novo treinamento"
          aoSalvar={(d) => criar(d, "Treinamento agendado")}
          campos={[
            { nome: "titulo", rotulo: "Tema", obrigatorio: true },
            { nome: "cliente", rotulo: "Cliente / turma" },
            { nome: "instrutor", rotulo: "Instrutor" },
            { nome: "data", rotulo: "Data e hora", tipo: "datetime-local" },
            { nome: "participantes", rotulo: "Participantes", tipo: "number" },
            { nome: "descricao", rotulo: "Conteúdo", tipo: "textarea", largura: "total" },
          ]}
        />
      </div>
      {erro && <Alert variant="destructive" className="mb-4"><AlertDescription>{erro}</AlertDescription></Alert>}
      <div className="vidro rounded-2xl border border-white/60 dark:border-white/10">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Treinamento</TableHead><TableHead>Data</TableHead><TableHead>Instrutor</TableHead>
              <TableHead className="text-right">Participantes</TableHead><TableHead>Status</TableHead><TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {itens.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground"><GraduationCap className="mx-auto mb-2 size-6 opacity-50" />Nenhum treinamento cadastrado.</TableCell></TableRow>
            ) : (
              itens.map((t) => (
                <TableRow key={t.id}>
                  <TableCell><p className="font-medium">{t.titulo}</p><p className="text-xs text-muted-foreground">{t.cliente}</p></TableCell>
                  <TableCell>{t.data ? formatarDataHora(t.data) : "—"}</TableCell>
                  <TableCell>{t.instrutor || "—"}</TableCell>
                  <TableCell className="text-right">{t.participantes}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {Object.entries(STATUS).map(([v, s]) => (
                        <button key={v} onClick={() => v !== t.status && atualizar(t.id, { status: v }, "Status atualizado")} className="cursor-pointer">
                          <Badge variant="outline" className={v === t.status ? s.classe : "opacity-40 hover:opacity-80"}>{s.rotulo}</Badge>
                        </button>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell><button onClick={() => remover(t.id)} className="cursor-pointer text-muted-foreground hover:text-destructive" aria-label="Remover"><Trash2 className="size-4" /></button></TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
