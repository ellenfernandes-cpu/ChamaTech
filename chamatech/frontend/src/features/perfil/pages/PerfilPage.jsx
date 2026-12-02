import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { RequerApi } from "@/components/layout/RequerApi";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { USAR_MOCK } from "@/config";
import { useAuth } from "@/features/auth/context/useAuth";
import { iniciais } from "@/lib/utils";
import { Servico } from "@/services";

export default function PerfilPage() {
  const { usuario, atualizarUsuario } = useAuth();
  const [nome, setNome] = useState(usuario?.nome || "");
  const [telefone, setTelefone] = useState(usuario?.telefone || "");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const ehAtendente = usuario?.perfil === "atendente";
  // A API real ainda não tem rota para editar o perfil (só o modo simulado tem).
  const podeSalvar = USAR_MOCK && typeof Servico.atualizarPerfil === "function";

  async function salvar(e) {
    e.preventDefault();
    setErro("");
    setSalvando(true);
    try {
      atualizarUsuario(await Servico.atualizarPerfil({ nome, telefone }));
      toast.success("Perfil atualizado");
    } catch (err) {
      setErro(err.message || "Não foi possível atualizar o perfil.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <PageHeader titulo="Meu perfil" descricao="Suas informações de acesso e contato." />
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card>
          <CardContent className="flex flex-col items-center pt-8 pb-6 text-center">
            <Avatar className="size-20"><AvatarFallback className="text-2xl">{iniciais(usuario?.nome)}</AvatarFallback></Avatar>
            <h2 className="mt-4 text-lg font-semibold">{usuario?.nome}</h2>
            <p className="text-sm text-muted-foreground">{usuario?.email}</p>
            <Badge variant="secondary" className="mt-3">{ehAtendente ? "Equipe de suporte" : "Cliente"}</Badge>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Dados pessoais</CardTitle>
            <CardDescription>O e-mail não pode ser alterado nesta versão.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={salvar} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="nome">Nome completo</Label>
                <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} minLength={2} required disabled={!podeSalvar} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" value={usuario?.email || ""} disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="telefone">Telefone (opcional)</Label>
                <Input id="telefone" type="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="(00) 00000-0000" disabled={!podeSalvar} />
              </div>
              {ehAtendente && (
                <>
                  <div className="space-y-2"><Label>Cargo</Label><Input value={usuario.cargo || ""} disabled /></div>
                  <div className="space-y-2"><Label>Setor</Label><Input value={usuario.setor || ""} disabled /></div>
                  <div className="space-y-2"><Label>Identificação funcional</Label><Input value={usuario.matricula || ""} disabled /></div>
                </>
              )}
              {erro && <Alert variant="destructive" className="sm:col-span-2"><AlertDescription>{erro}</AlertDescription></Alert>}
              <div className="sm:col-span-2">
                {podeSalvar ? (
                  <Button type="submit" disabled={salvando}>{salvando ? "Salvando…" : "Salvar alterações"}</Button>
                ) : (
                  <RequerApi recurso="Editar perfil" endpoint="PATCH /usuarios/me" compacto />
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
