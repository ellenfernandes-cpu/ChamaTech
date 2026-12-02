import { useCallback, useEffect, useMemo, useState } from "react";
import { chamadosApi } from "../api/chamados";
import { ChamadosContext } from "./ChamadosContext";

const INTERVALO_ATUALIZACAO = 60_000; // recarrega a lista a cada 1 min (notificações)

// Guarda a lista de chamados uma vez para o app inteiro
// (dashboard, fila, busca do header e notificações usam a mesma lista).
export function ChamadosProvider({ children }) {
  const [chamados, setChamados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const recarregar = useCallback(async () => {
    try {
      const lista = await chamadosApi.listar();
      setChamados(lista);
      setErro("");
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    recarregar();
    const id = setInterval(recarregar, INTERVALO_ATUALIZACAO);
    return () => clearInterval(id);
  }, [recarregar]);

  // Atualiza um chamado na lista local depois de uma ação (status, comentário...)
  const substituir = useCallback((chamado) => {
    setChamados((lista) => {
      const existe = lista.some((c) => c.id === chamado.id);
      return existe ? lista.map((c) => (c.id === chamado.id ? chamado : c)) : [chamado, ...lista];
    });
  }, []);

  const valor = useMemo(
    () => ({ chamados, carregando, erro, recarregar, substituir, setChamados }),
    [chamados, carregando, erro, recarregar, substituir]
  );

  return <ChamadosContext.Provider value={valor}>{children}</ChamadosContext.Provider>;
}
