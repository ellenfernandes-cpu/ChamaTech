import { Maximize2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useChamaAI } from "../hooks/useChamaAI";
import { Conversa } from "./Conversa";

const FRASES = ["Ei, chama que te ajudo! 🔥", "Quer que eu organize sua fila?", "Posso te lembrar de algo importante?", "Dúvida? Me pergunta!", "Tá com chamado parado? Me chama!"];

// Pet do Chama.AI no canto da tela, em todas as páginas logadas.
export function ChamaAIWidget() {
  const { aberto, setAberto, aviso, setAviso } = useChamaAI();
  const { pathname } = useLocation();
  const [frase, setFrase] = useState(null);

  // Balão com frases de tempos em tempos (some sozinho)
  useEffect(() => {
    if (aberto) return;
    let i = 0;
    const mostrar = () => {
      setFrase(FRASES[i++ % FRASES.length]);
      setTimeout(() => setFrase(null), 6000);
    };
    const primeiro = setTimeout(mostrar, 2500);
    const ciclo = setInterval(mostrar, 90_000);
    return () => {
      clearTimeout(primeiro);
      clearInterval(ciclo);
    };
  }, [aberto]);

  if (pathname === "/assistente-ia") return null;
  const balao = aviso ? `⏰ ${aviso}` : frase;

  return (
    <div className="print:hidden fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {aberto && (
        <div className="vidro animate-surgir flex h-[min(600px,calc(100vh-7rem))] !bg-white/90 dark:!bg-[#1a120e]/92 w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-white/60 dark:border-white/10">
          <header className="flex items-center gap-2.5 border-b border-white/50 bg-gradient-to-r from-orange-500/90 to-red-500/90 px-4 py-3 text-white">
            <img src="/brand/chamaai-pet.png" alt="" className="size-9 object-contain drop-shadow" />
            <div className="flex-1 leading-tight">
              <p className="font-bold">Chama<span className="text-orange-100">.ai</span></p>
              <p className="text-xs text-white/80">Seu assistente de suporte</p>
            </div>
            <Button asChild variant="ghost" size="icon" className="size-8 text-white hover:bg-white/20 hover:text-white">
              <Link to="/assistente-ia" onClick={() => setAberto(false)} aria-label="Abrir em tela cheia"><Maximize2 /></Link>
            </Button>
            <Button variant="ghost" size="icon" className="size-8 text-white hover:bg-white/20 hover:text-white" onClick={() => setAberto(false)} aria-label="Fechar">
              <X />
            </Button>
          </header>
          <Conversa className="flex-1" compacta />
        </div>
      )}

      <div className="flex items-end gap-2">
        {!aberto && balao && (
          <button
            onClick={() => {
              setAviso(null);
              setAberto(true);
            }}
            className={cn(
              "vidro animate-surgir mb-6 max-w-56 cursor-pointer rounded-2xl rounded-br-sm border border-white/70 px-3.5 py-2 text-left text-sm font-medium dark:border-white/10",
              aviso && "border-primary/50 text-primary"
            )}
          >
            {balao}
          </button>
        )}
        <button
          onClick={() => {
            setAviso(null);
            setAberto((a) => !a);
          }}
          aria-label={aberto ? "Fechar Chama.AI" : "Abrir Chama.AI"}
          className="group relative size-20 cursor-pointer"
        >
          <span className="absolute inset-2 rounded-full bg-gradient-to-br from-orange-400/50 to-red-500/40 blur-xl transition-opacity group-hover:opacity-100" />
          <img src="/brand/chamaai-pet.png" alt="Chama.AI" className="relative size-full animate-flutuar object-contain drop-shadow-lg transition-transform group-hover:scale-110" />
          {aviso && <span className="absolute top-1 right-1 size-3.5 animate-ping rounded-full bg-primary" />}
        </button>
      </div>
    </div>
  );
}
