import { KeyRound, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { RequerApi } from "@/components/layout/RequerApi";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatarData } from "@/features/chamados/lib/formatadores";
import { useRecurso } from "@/lib/useRecurso";
import { iniciais } from "@/lib/utils";

const PASSOS = [
  "No portal do Azure, registre um app em Microsoft Entra ID (tipo SPA) com o redirect http://localhost:8080.",
  "Crie os grupos ChamaTech-Clientes, ChamaTech-Tecnicos e ChamaTech-Admins e envie-os no token (groups claim).",
  "Informe VITE_ENTRA_CLIENT_ID e VITE_ENTRA_TENANT_ID no build do front e ENTRA_TENANT_ID no backend.",
  "O backend valida o token da Microsoft e associa o grupo ao perfil (cliente, atendente ou admin).",
];

export default function AcessoPage() {
  const { itens: usuarios, erro } = useRecurso("/usuarios");
  const contagem = usuarios.reduce((acc, u) => ({ ...acc, [u.perfil]: (acc[u.perfil] ?? 0) + 1 }), {});

  return (
    <>
      <PageHeader titulo="Acesso e perfis" descricao="Quem usa o ChamaTech e com qual perfil." />
      {erro && <Alert variant="destructive" className="mb-4"><AlertDescription>{erro}</AlertDescription></Alert>}
      <div className="grid items-start gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Users className="size-4" /> Usuários</CardTitle>
            <CardDescription>{usuarios.length} usuários · {contagem.atendente ?? 0} da equipe · {contagem.cliente ?? 0} clientes</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Nome</TableHead><TableHead>Perfil</TableHead><TableHead>Setor</TableHead><TableHead>Desde</TableHead></TableRow></TableHeader>
              <TableBody>
                {usuarios.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar><AvatarFallback>{iniciais(u.nome)}</AvatarFallback></Avatar>
                        <div><p className="font-medium">{u.nome}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant={u.perfil === "atendente" ? "default" : "secondary"}>{u.perfil === "atendente" ? "Equipe de suporte" : "Cliente"}</Badge></TableCell>
                    <TableCell>{u.setor || "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{u.criado_em ? formatarData(u.criado_em) : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><KeyRound className="size-4" /> Login com Microsoft Entra ID</CardTitle>
            <CardDescription>Para ativar o SSO falta registrar o app no Azure da empresa.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ol className="list-decimal space-y-2 pl-4 text-sm text-muted-foreground">{PASSOS.map((p) => <li key={p}>{p}</li>)}</ol>
            <RequerApi recurso="SSO Entra ID" endpoint="POST /auth/entra (validação do token Microsoft)" compacto />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
