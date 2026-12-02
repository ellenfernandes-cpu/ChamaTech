import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "./api";

// Lista + CRUD de uma rota simples da API (implantações, treinamentos, agenda...).
export function useRecurso(caminho) {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const recarregar = useCallback(async () => {
    try {
      setItens(await api(caminho));
      setErro("");
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }, [caminho]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    recarregar();
  }, [recarregar]);

  const executar = useCallback(
    async (fn, msg) => {
      try {
        const r = await fn();
        await recarregar();
        if (msg) toast.success(msg);
        return r;
      } catch (e) {
        toast.error(e.message);
        throw e;
      }
    },
    [recarregar]
  );

  return {
    itens,
    setItens,
    carregando,
    erro,
    recarregar,
    criar: (dados, msg = "Salvo") => executar(() => api(caminho, { metodo: "POST", corpo: dados }), msg),
    atualizar: (id, dados, msg) => executar(() => api(`${caminho}/${id}`, { metodo: "PATCH", corpo: dados }), msg),
    remover: (id, msg = "Removido") => executar(() => api(`${caminho}/${id}`, { metodo: "DELETE" }), msg),
  };
}
