import { ChevronRight, Home } from "lucide-react";
import { Fragment } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/context/useAuth";
import { itemPorRota } from "./navegacao";

const EXTRAS = {
  "/novo-chamado": [{ titulo: "Chamados", rota: "/chamados" }, { titulo: "Novo chamado" }],
  "/perfil": [{ titulo: "Meu perfil" }],
};

function montar(pathname, perfil) {
  if (EXTRAS[pathname]) return EXTRAS[pathname];

  const detalhe = pathname.match(/^\/chamado\/(\d+)/);
  if (detalhe) {
    return [
      { titulo: perfil === "cliente" ? "Meus chamados" : "Fila de chamados", rota: "/chamados" },
      { titulo: `CH-${detalhe[1].padStart(4, "0")}` },
    ];
  }

  const cliente = pathname.match(/^\/clientes\/(.+)/);
  if (cliente) return [{ titulo: "Clientes", rota: "/clientes" }, { titulo: decodeURIComponent(cliente[1]) }];

  const item = itemPorRota(pathname);
  if (!item) return [];
  const titulo = perfil === "cliente" && item.tituloCliente ? item.tituloCliente : item.titulo;
  return [{ titulo }];
}

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const { usuario } = useAuth();
  const partes = montar(pathname, usuario?.perfil);

  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
      <Link to="/dashboard" className="hover:text-foreground" aria-label="Início">
        <Home className="size-4" />
      </Link>
      {partes.map((p, i) => (
        <Fragment key={i}>
          <ChevronRight className="size-3.5 shrink-0 opacity-60" />
          {p.rota && i < partes.length - 1 ? (
            <Link to={p.rota} className="truncate hover:text-foreground">
              {p.titulo}
            </Link>
          ) : (
            <span className="truncate font-medium text-foreground">{p.titulo}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
