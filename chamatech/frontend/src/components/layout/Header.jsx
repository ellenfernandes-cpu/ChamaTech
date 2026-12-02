import { LogOut, Menu, Moon, Plus, Sun, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/context/useAuth";
import { NotificacoesMenu } from "@/features/notificacoes/components/NotificacoesMenu";
import { useTema } from "@/lib/tema";
import { iniciais } from "@/lib/utils";
import { Breadcrumbs } from "./Breadcrumbs";
import { BuscaGlobal } from "./BuscaGlobal";

export function Header({ aoAbrirMenu }) {
  const { usuario, logout } = useAuth();
  const { escuro, alternar } = useTema();
  const navigate = useNavigate();
  const ehAtendente = usuario?.perfil === "atendente";

  function sair() {
    logout();
    navigate("/");
  }

  return (
    <header className="vidro print:hidden sticky top-0 z-30 border-b border-white/50 dark:border-white/10">
      <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={aoAbrirMenu} aria-label="Abrir menu">
          <Menu />
        </Button>

        <div className="hidden min-w-0 flex-1 md:block">
          <Breadcrumbs />
        </div>

        <BuscaGlobal className="flex-1 md:w-80 md:flex-none" />

        <div className="flex items-center gap-1">
          {!ehAtendente && (
            <Button asChild size="sm" aria-label="Abrir chamado">
              <Link to="/novo-chamado">
                <Plus /> <span className="hidden sm:inline">Abrir chamado</span>
              </Link>
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={alternar} aria-label={escuro ? "Usar tema claro" : "Usar tema escuro"}>
            {escuro ? <Sun /> : <Moon />}
          </Button>
          <NotificacoesMenu />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-1 flex cursor-pointer items-center gap-2 rounded-md p-1 hover:bg-accent" aria-label="Menu do usuário">
                <Avatar>
                  <AvatarFallback>{iniciais(usuario?.nome)}</AvatarFallback>
                </Avatar>
                <div className="hidden text-left leading-tight xl:block">
                  <p className="max-w-36 truncate text-sm font-medium">{usuario?.nome}</p>
                  <p className="text-xs text-muted-foreground">{ehAtendente ? "Equipe de suporte" : "Cliente"}</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <p className="truncate">{usuario?.nome}</p>
                <p className="truncate text-xs font-normal text-muted-foreground">{usuario?.email}</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => navigate("/perfil")}>
                <User /> Meu perfil
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={sair} className="text-destructive focus:text-destructive [&_svg]:!text-destructive">
                <LogOut /> Sair da conta
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
