import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StatusBadge } from "@/features/chamados/components/Badges";
import { useChamados } from "@/features/chamados/hooks/useChamados";
import { cn } from "@/lib/utils";

// Busca de chamados no header (código, título ou solicitante). Atalho: Ctrl+K.
export function BuscaGlobal({ className }) {
  const { chamados } = useChamados();
  const navigate = useNavigate();
  const [termo, setTermo] = useState("");
  const [aberta, setAberta] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    function atalho(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    }
    window.addEventListener("keydown", atalho);
    return () => window.removeEventListener("keydown", atalho);
  }, []);

  const resultados = useMemo(() => {
    const t = termo.trim().toLowerCase();
    if (!t) return [];
    return chamados
      .filter((c) => [c.codigo, c.titulo, c.usuarioNome].some((v) => v?.toLowerCase().includes(t)))
      .slice(0, 6);
  }, [termo, chamados]);

  function ir(chamado) {
    setTermo("");
    setAberta(false);
    ref.current?.blur();
    if (chamado) navigate(`/chamado/${chamado.id}`);
    else navigate(`/chamados?busca=${encodeURIComponent(termo.trim())}`);
  }

  function teclas(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAtivo((a) => Math.min(a + 1, resultados.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && termo.trim()) {
      e.preventDefault();
      ir(resultados[ativo]);
    } else if (e.key === "Escape") {
      setAberta(false);
      ref.current?.blur();
    }
  }

  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={ref}
        value={termo}
        onChange={(e) => {
          setTermo(e.target.value);
          setAtivo(0);
          setAberta(true);
        }}
        onFocus={() => setAberta(true)}
        onBlur={() => setTimeout(() => setAberta(false), 150)}
        onKeyDown={teclas}
        placeholder="Buscar chamados…"
        aria-label="Buscar chamados"
        className="h-9 w-full rounded-md border border-input bg-muted/50 pr-14 pl-9 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:bg-card focus:ring-[3px] focus:ring-ring/30"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border bg-card px-1.5 text-[10px] font-medium text-muted-foreground sm:block">
        Ctrl K
      </kbd>

      {aberta && termo.trim() && (
        <div className="absolute top-11 z-50 w-full overflow-hidden rounded-md border bg-popover shadow-lg">
          {resultados.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted-foreground">Nenhum chamado encontrado.</p>
          ) : (
            resultados.map((c, i) => (
              <button
                key={c.id}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => ir(c)}
                onMouseEnter={() => setAtivo(i)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left text-sm",
                  i === ativo && "bg-accent"
                )}
              >
                <span className="font-mono text-xs text-muted-foreground">{c.codigo}</span>
                <span className="min-w-0 flex-1 truncate">{c.titulo}</span>
                <StatusBadge status={c.status} />
              </button>
            ))
          )}
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ir(null)}
            className="w-full cursor-pointer border-t px-3 py-2 text-left text-xs text-primary hover:bg-accent"
          >
            Ver todos os resultados para “{termo.trim()}”
          </button>
        </div>
      )}
    </div>
  );
}
