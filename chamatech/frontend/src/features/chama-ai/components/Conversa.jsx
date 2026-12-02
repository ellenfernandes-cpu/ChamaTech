import { Eraser, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useChamaAI } from "../hooks/useChamaAI";
import { AcaoCard } from "./AcaoCard";

const SUGESTOES = ["Organiza minha fila", "Me lembra em 30 min de revisar o CH-0001", "Não deixa esquecer de renovar o SSL", "Meus lembretes", "Como abrir um novo chamado?"];

function Texto({ texto }) {
  // **negrito** simples
  return texto.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>
  );
}

export function Conversa({ className, compacta = false }) {
  const { mensagens, pensando, enviar, limparConversa, modo } = useChamaAI();
  const [texto, setTexto] = useState("");
  const fim = useRef(null);

  useEffect(() => {
    fim.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensagens, pensando]);

  function submeter(e) {
    e?.preventDefault();
    if (!texto.trim() || pensando) return;
    enviar(texto);
    setTexto("");
  }

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {mensagens.map((m) => (
          <div key={m.id} className={cn("flex gap-2", m.papel === "user" && "justify-end")}>
            {m.papel === "assistant" && <img src="/brand/chamaai-pet.png" alt="" className="mt-0.5 size-8 shrink-0 object-contain" />}
            <div className={cn("max-w-[85%] space-y-2", m.papel === "user" && "items-end")}>
              <div
                className={cn(
                  "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line",
                  m.papel === "user"
                    ? "rounded-br-md bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-md shadow-orange-500/20"
                    : "rounded-bl-md border border-white/70 bg-white/80 dark:border-white/10 dark:bg-white/10",
                  m.erro && "border-destructive/40 text-destructive"
                )}
              >
                <Texto texto={m.texto} />
              </div>
              {m.acoes?.length > 0 && <div className="space-y-1.5">{m.acoes.map((a, i) => <AcaoCard key={i} acao={a} />)}</div>}
            </div>
          </div>
        ))}
        {pensando && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <img src="/brand/chamaai-pet.png" alt="" className="size-8 animate-flutuar object-contain" />
            <span className="flex gap-1">
              {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${i * 120}ms` }} />)}
            </span>
          </div>
        )}
        <div ref={fim} />
      </div>

      <div className="border-t border-white/50 p-3 dark:border-white/10">
        {!compacta || mensagens.length < 3 ? (
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
            {SUGESTOES.map((s) => (
              <button key={s} onClick={() => enviar(s)} disabled={pensando} className="shrink-0 cursor-pointer rounded-full border border-primary/20 bg-white/60 px-2.5 py-1 text-xs text-secondary-foreground hover:bg-secondary dark:bg-white/5">
                {s}
              </button>
            ))}
          </div>
        ) : null}
        <form onSubmit={submeter} className="flex items-end gap-2">
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) submeter(e);
            }}
            rows={1}
            maxLength={2000}
            placeholder="Pergunte ou peça algo ao Chama.AI…"
            className="max-h-32 min-h-10 flex-1 resize-none rounded-xl border border-input bg-white/80 px-3 py-2.5 text-sm outline-none focus:border-ring focus:ring-[3px] focus:ring-ring/25 dark:bg-white/5"
          />
          <Button type="submit" size="icon" className="size-10 rounded-xl" disabled={pensando || !texto.trim()} aria-label="Enviar">
            <SendHorizontal />
          </Button>
        </form>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{modo === "claude" ? "Conectado à Claude API" : "Modo demo (sem chave de IA)"}</span>
          <button onClick={limparConversa} className="flex cursor-pointer items-center gap-1 hover:text-foreground"><Eraser className="size-3" /> Limpar</button>
        </div>
      </div>
    </div>
  );
}
