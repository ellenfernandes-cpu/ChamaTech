import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Servico } from "@/services";
import { AuthLayout } from "../components/AuthLayout";
import { useAuth } from "../context/useAuth";

export default function CadastroPage() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function cadastrar(e) {
    e.preventDefault();
    setErro("");
    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }
    setEnviando(true);
    try {
      const { usuario, token } = await Servico.cadastrar({ nome, email, senha });
      login(usuario, token);
      navigate("/dashboard");
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  const senhasDiferentes = confirmarSenha && senha !== confirmarSenha;

  return (
    <AuthLayout
      titulo="Crie sua conta"
      descricao="Preencha seus dados para começar."
      rodape={<>Já tem uma conta? <Link to="/" className="font-medium text-primary hover:underline">Entrar</Link></>}
    >
      <form onSubmit={cadastrar} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="nome">Nome completo</Label>
          <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Digite seu nome" minLength={2} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@empresa.com" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="senha">Senha</Label>
          <Input id="senha" type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo de 6 caracteres" minLength={6} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmar">Confirmar senha</Label>
          <Input id="confirmar" type="password" autoComplete="new-password" value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} placeholder="Digite a senha novamente" aria-invalid={senhasDiferentes || undefined} required />
          {senhasDiferentes && <p className="text-xs text-destructive">As senhas não coincidem.</p>}
        </div>
        {erro && <Alert variant="destructive"><AlertDescription className="whitespace-pre-line">{erro}</AlertDescription></Alert>}
        <Button type="submit" className="w-full" size="lg" disabled={enviando}>{enviando ? "Criando conta…" : "Criar conta"}</Button>
      </form>
    </AuthLayout>
  );
}
