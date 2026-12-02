import {
  BarChart3,
  BookOpen,
  Bot,
  Building2,
  CalendarDays,
  FileText,
  GraduationCap,
  KanbanSquare,
  LayoutDashboard,
  ShieldCheck,
  Ticket,
} from "lucide-react";

// Menu lateral. "perfis" limita quem vê o item; "novo" mostra o selo "Novo".
export const GRUPOS_MENU = [
  {
    titulo: "Atendimento",
    itens: [
      { titulo: "Dashboard", rota: "/dashboard", icone: LayoutDashboard },
      { titulo: "Fila de chamados", tituloCliente: "Meus chamados", rota: "/chamados", icone: Ticket },
      { titulo: "Clientes", rota: "/clientes", icone: Building2, perfis: ["atendente"] },
    ],
  },
  {
    titulo: "Conhecimento",
    itens: [
      { titulo: "Base de conhecimento", rota: "/ajuda", icone: BookOpen },
      { titulo: "Chama.AI", rota: "/assistente-ia", icone: Bot, novo: true },
    ],
  },
  {
    titulo: "Gestão",
    perfis: ["atendente"],
    itens: [
      { titulo: "Relatórios", rota: "/relatorios", icone: FileText },
      { titulo: "Agenda", rota: "/agenda", icone: CalendarDays },
      { titulo: "Implantações", rota: "/implantacoes", icone: KanbanSquare },
      { titulo: "Treinamentos", rota: "/treinamentos", icone: GraduationCap },
    ],
  },
  {
    titulo: "Administração",
    perfis: ["atendente"],
    itens: [
      { titulo: "Acesso e perfis", rota: "/acesso", icone: ShieldCheck },
      { titulo: "Métricas", rota: "/metricas", icone: BarChart3 },
    ],
  },
];

export function menuParaPerfil(perfil) {
  const pode = (perfis) => !perfis || perfis.includes(perfil);
  return GRUPOS_MENU.filter((g) => pode(g.perfis))
    .map((g) => ({
      ...g,
      itens: g.itens
        .filter((i) => pode(i.perfis))
        .map((i) => ({ ...i, titulo: perfil === "cliente" && i.tituloCliente ? i.tituloCliente : i.titulo })),
    }))
    .filter((g) => g.itens.length > 0);
}

export function itemPorRota(rota) {
  for (const g of GRUPOS_MENU) {
    const item = g.itens.find((i) => i.rota === rota);
    if (item) return item;
  }
  return null;
}
