import { AlertCircle, Eye, EyeOff, HelpCircle, Loader2, LogIn, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Servico } from "@/services";
import { useAuth } from "../../context/useAuth";

function LogoMicrosoft() {
  return (
    <svg viewBox="0 0 21 21" className="size-[22px]" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

// Mesma lógica de autenticação de antes: Servico.login + useAuth().login.
export function LoginForm({ mobile = false }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function entrar(e) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      const { usuario, token } = await Servico.login(email, senha);
      login(usuario, token);
      navigate("/dashboard");
    } catch (err) {
      setErro(err.message);
      setTentativa((t) => t + 1);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div
      className={cn("ctl-card ctl-entrar-2 flex flex-col", mobile ? "w-full max-w-[480px] px-6 pt-8 pb-7" : "h-[707px] w-[555px] px-[62px] pt-[52px]")}
    >
      <h1 className={cn("ctl-card-titulo", mobile && "!text-[36px]")}>
        Bem-vindo à
        <br />
        Chama<span className="ctl-degrade-texto">Tech</span>
      </h1>
      <p className={cn("mt-3 text-[17px] text-[#d9cbc2]", mobile && "text-[15px]")}>Acesse sua conta para acompanhar seus chamados.</p>

      <form onSubmit={entrar} className={cn("flex flex-col", mobile ? "mt-6" : "mt-[25px]")}>
        <label className="ctl-campo flex items-center gap-3 px-4" data-erro={!!erro}>
          <Mail className="size-[21px] shrink-0 text-[#e9dcd3]" strokeWidth={1.8} aria-hidden="true" />
          <span className="sr-only">E-mail</span>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" className="h-full w-full bg-transparent text-white outline-none" />
        </label>

        <label className="ctl-campo mt-6 flex items-center gap-3 px-4" data-erro={!!erro}>
          <Lock className="size-[21px] shrink-0 text-[#e9dcd3]" strokeWidth={1.8} aria-hidden="true" />
          <span className="sr-only">Senha</span>
          <input id="senha" type={verSenha ? "text" : "password"} autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Senha" className="h-full w-full bg-transparent text-white outline-none" />
          <button type="button" onClick={() => setVerSenha((v) => !v)} className="ctl-foco cursor-pointer p-1 text-[#e9dcd3] hover:text-[#ff6a1a]" aria-label={verSenha ? "Ocultar senha" : "Mostrar senha"} aria-pressed={verSenha}>
            {verSenha ? <Eye className="size-[21px]" strokeWidth={1.8} /> : <EyeOff className="size-[21px]" strokeWidth={1.8} />}
          </button>
        </label>

        <div className="mt-[22px] flex h-6 items-center justify-end">
          <Link to="/ajuda" className="ctl-link ctl-foco text-[16px]" title="Veja na Central de ajuda como recuperar o acesso">Esqueci minha senha</Link>
        </div>

        {erro && (
          <div key={tentativa} role="alert" className="ctl-tremer mt-3 flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-500/10 px-3.5 py-2 text-[14px] text-red-200">
            <AlertCircle className="size-4 shrink-0" /> {erro}
          </div>
        )}

        <button type="submit" disabled={enviando} className={cn("ctl-botao ctl-foco flex w-full cursor-pointer items-center justify-center gap-3 text-white disabled:cursor-wait", erro ? "mt-4" : "mt-[22px]")}>
          {enviando ? <Loader2 className="ctl-girar size-6" /> : <LogIn className="size-6" strokeWidth={2.2} />}
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <div className="mt-[22px] flex items-center gap-4 text-[16px] text-[#b3a197]">
        <span className="h-px flex-1 bg-white/12" /> ou <span className="h-px flex-1 bg-white/12" />
      </div>

      <button type="button" disabled title="Login com Microsoft Entra ID chega em breve" className="ctl-microsoft mt-[18px] flex w-full cursor-not-allowed items-center justify-center gap-3 text-[#f5ebe4]">
        <LogoMicrosoft /> Entrar com Microsoft
        <span className="rounded-full bg-[#ff5500]/15 px-2.5 py-0.5 text-[12px] font-bold text-[#ff8a3d]">Em breve</span>
      </button>

      <p className={cn("text-center text-[#e9dcd3]", mobile ? "mt-7 text-[15px]" : "mt-[30px] text-[17px]")}>
        Ainda não tem uma conta? <Link to="/cadastro" className="ctl-link ctl-foco whitespace-nowrap">Cadastre-se</Link>
      </p>
      <Link to="/ajuda" className="ctl-link ctl-foco mx-auto mt-[14px] flex items-center gap-2 text-[16px]">
        <HelpCircle className="size-[19px]" strokeWidth={2} /> Central de ajuda
      </Link>
    </div>
  );
}
