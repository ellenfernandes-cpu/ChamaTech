import { CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { ChamaTechLogo } from "@/components/brand/ChamaTechLogo";

const DESTAQUES = [
  "Abra e acompanhe chamados em um só lugar",
  "Prazos de SLA visíveis para todo o time",
  "Chama.AI: lembretes, fila organizada e respostas na hora",
];

function Marca({ escura = false }) {
  return <Link to="/"><ChamaTechLogo tema={escura ? "escuro" : "auto"} /></Link>;
}

export function AuthLayout({ titulo, descricao, children, rodape }) {
  return (
    <div className="grid min-h-full lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-[#140d0a] p-10 text-white lg:flex lg:flex-col">
        <div className="absolute -top-32 -right-24 size-[28rem] rounded-full bg-orange-600/40 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 size-[30rem] rounded-full bg-red-600/30 blur-3xl" />
        <div className="relative"><Marca escura /></div>
        <p className="relative mt-1 ml-1 text-xs tracking-[0.3em] text-white/50 uppercase">Plataforma de chamados</p>

        <div className="relative mt-auto grid grid-cols-[1fr_auto] items-end gap-6">
          <div className="max-w-md">
            <h2 className="text-4xl leading-tight font-bold">
              Suporte que <span className="bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">pega fogo</span> — no bom sentido.
            </h2>
            <ul className="mt-6 space-y-3 text-white/80">
              {DESTAQUES.map((d) => (
                <li key={d} className="flex items-center gap-2.5"><CheckCircle2 className="size-5 shrink-0 text-orange-400" /> {d}</li>
              ))}
            </ul>
          </div>
          <div className="relative flex flex-col items-center">
            <div className="animate-surgir mb-2 rounded-2xl rounded-br-sm border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur-xl">
              Ei, chama que te ajudo! 🔥
            </div>
            <img src="/brand/chamaai-pet.png" alt="Chama.AI" className="w-44 animate-flutuar drop-shadow-[0_20px_40px_rgba(249,115,22,0.35)]" />
          </div>
        </div>
        <p className="relative mt-10 text-sm text-white/40">© {new Date().getFullYear()} ChamaTech · Projeto DevOps CEUB</p>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="vidro w-full max-w-md rounded-3xl border border-white/70 p-8 dark:border-white/10">
          <div className="mb-8 lg:hidden"><Marca /></div>
          <h1 className="text-2xl font-bold tracking-tight">{titulo}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{descricao}</p>
          <div className="mt-8">{children}</div>
          {rodape && <div className="mt-6 text-center text-sm text-muted-foreground">{rodape}</div>}
        </div>
      </main>
    </div>
  );
}
