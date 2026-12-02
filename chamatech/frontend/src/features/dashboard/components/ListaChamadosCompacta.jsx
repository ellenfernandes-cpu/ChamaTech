import { Link } from "react-router-dom";
import { SlaBadge, StatusBadge } from "@/features/chamados/components/Badges";
import { tempoRelativo } from "@/features/chamados/lib/formatadores";

export function ListaChamadosCompacta({ chamados, vazio = "Nenhum chamado.", mostrarSla = false }) {
  if (chamados.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">{vazio}</p>;
  }
  return (
    <ul className="divide-y">
      {chamados.map((c) => (
        <li key={c.id}>
          <Link to={`/chamado/${c.id}`} className="flex items-center gap-3 px-1 py-3 hover:bg-muted/50">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{c.titulo}</p>
              <p className="text-xs text-muted-foreground">
                <span className="font-mono">{c.codigo}</span> · {c.usuarioNome} · {tempoRelativo(c.atualizadoEm)}
              </p>
            </div>
            {mostrarSla ? <SlaBadge chamado={c} /> : <StatusBadge status={c.status} />}
          </Link>
        </li>
      ))}
    </ul>
  );
}
