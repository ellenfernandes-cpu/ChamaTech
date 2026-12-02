import { ChevronsLeft, ChevronsRight, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/features/auth/context/useAuth";
import { cn } from "@/lib/utils";
import { ChamaTechLogo } from "@/components/brand/ChamaTechLogo";
import { menuParaPerfil } from "./navegacao";

function ItemMenu({ item, recolhida, aoNavegar }) {
  const Icone = item.icone;
  const link = (
    <NavLink
      to={item.rota}
      onClick={aoNavegar}
      className={({ isActive }) =>
        cn(
          "group flex h-9 items-center gap-3 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
          isActive && "bg-primary/12 text-primary font-semibold shadow-[inset_2px_0_0_var(--primary)]",
          recolhida && "justify-center px-0"
        )
      }
    >
      <Icone className="size-4.5 shrink-0" />
      {!recolhida && (
        <>
          <span className="truncate">{item.titulo}</span>
          {item.novo && (
            <Badge className="ml-auto px-1.5 text-[10px]">Novo</Badge>
          )}
        </>
      )}
    </NavLink>
  );

  if (!recolhida) return link;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">
        {item.titulo}
      </TooltipContent>
    </Tooltip>
  );
}

export function Sidebar({ recolhida, aoAlternar, aberta, aoFechar }) {
  const { usuario } = useAuth();
  const grupos = menuParaPerfil(usuario?.perfil);

  return (
    <>
      {/* fundo escurecido no celular */}
      <div
        onClick={aoFechar}
        className={cn("fixed inset-0 z-40 bg-black/40 lg:hidden", aberta ? "block" : "hidden")}
      />
      <aside
        className={cn(
          "vidro print:hidden fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/50 text-sidebar-foreground transition-[width,transform] duration-200 dark:border-white/10",
          recolhida ? "lg:w-16" : "lg:w-64",
          "w-64",
          aberta ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className={cn("flex h-16 items-center border-b px-4", recolhida && "lg:justify-center lg:px-0")}>
          <ChamaTechLogo tamanho="sm" somenteIcone={recolhida} />
          <Button variant="ghost" size="icon" className="ml-auto lg:hidden" onClick={aoFechar} aria-label="Fechar menu">
            <X />
          </Button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {grupos.map((grupo) => (
            <div key={grupo.titulo} className="space-y-1">
              {!recolhida ? (
                <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
                  {grupo.titulo}
                </p>
              ) : (
                <div className="mx-auto mb-2 h-px w-6 bg-border" />
              )}
              {grupo.itens.map((item) => (
                <ItemMenu key={item.rota} item={item} recolhida={recolhida} aoNavegar={aoFechar} />
              ))}
            </div>
          ))}
        </nav>

        <div className="hidden border-t p-3 lg:block">
          <Button
            variant="ghost"
            size="sm"
            onClick={aoAlternar}
            className={cn("w-full justify-start text-muted-foreground", recolhida && "justify-center")}
            aria-label={recolhida ? "Expandir menu" : "Recolher menu"}
          >
            {recolhida ? <ChevronsRight /> : <><ChevronsLeft /> Recolher menu</>}
          </Button>
        </div>
      </aside>
    </>
  );
}
