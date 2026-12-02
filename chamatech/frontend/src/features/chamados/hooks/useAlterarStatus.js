import { useCallback } from "react";
import { toast } from "sonner";
import { chamadosApi } from "../api/chamados";
import { STATUS } from "../types";
import { useChamados } from "./useChamados";

// Altera o status com atualização otimista e desfaz em caso de erro.
export function useAlterarStatus() {
  const { chamados, substituir } = useChamados();

  return useCallback(
    async (id, novoStatus) => {
      const anterior = chamados.find((c) => c.id === id);
      if (!anterior || anterior.status === novoStatus) return anterior;

      substituir({ ...anterior, status: novoStatus });
      try {
        const atualizado = await chamadosApi.alterarStatus(id, novoStatus);
        substituir(atualizado);
        toast.success(`${atualizado.codigo} movido para ${STATUS[novoStatus].label}`);
        return atualizado;
      } catch (e) {
        substituir(anterior);
        toast.error(e.message || "Não foi possível alterar o status.");
        throw e;
      }
    },
    [chamados, substituir]
  );
}
