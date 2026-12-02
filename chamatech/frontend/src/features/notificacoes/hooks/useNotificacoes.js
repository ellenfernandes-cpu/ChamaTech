import { useCallback, useMemo, useState } from "react";
import { useAuth } from "@/features/auth/context/useAuth";
import { useChamados } from "@/features/chamados/hooks/useChamados";
import { STATUS } from "@/features/chamados/types";

// Notificações do portal, derivadas da lista de chamados (novos e atualizados).
// Só o "visto até" fica no navegador; nenhum dado do sistema é gravado.
const chave = (id) => `chamatech_notificacoes_vistas_${id}`;

export function useNotificacoes() {
  const { usuario } = useAuth();
  const { chamados } = useChamados();
  const [vistoEm, setVistoEm] = useState(() => Number(localStorage.getItem(chave(usuario?.id)) || 0));

  const itens = useMemo(() => {
    return chamados
      .map((c) => {
        const atualizado = new Date(c.atualizadoEm).getTime();
        const novo = atualizado - new Date(c.criadoEm).getTime() < 2000;
        return {
          id: `${c.id}-${atualizado}`,
          chamadoId: c.id,
          quando: atualizado,
          titulo: novo
            ? usuario?.perfil === "atendente"
              ? `Novo chamado de ${c.usuarioNome}`
              : "Chamado aberto"
            : `Atualizado: ${STATUS[c.status]?.label ?? c.status}`,
          descricao: `${c.codigo} · ${c.titulo}`,
        };
      })
      .sort((a, b) => b.quando - a.quando)
      .slice(0, 12);
  }, [chamados, usuario?.perfil]);

  const naoLidas = itens.filter((i) => i.quando > vistoEm).length;

  const marcarComoLidas = useCallback(() => {
    const agora = Date.now();
    localStorage.setItem(chave(usuario?.id), String(agora));
    setVistoEm(agora);
  }, [usuario?.id]);

  return { itens, naoLidas, vistoEm, marcarComoLidas };
}
