import { useCallback, useEffect, useState } from "react";
import { chamadosApi } from "../api/chamados";

export function useChamadoDetalhe(id) {
  const [chamado, setChamado] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let cancelado = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCarregando(true);
    Promise.all([chamadosApi.buscar(id), chamadosApi.listarComentarios(id)])
      .then(([c, coms]) => {
        if (cancelado) return;
        setChamado(c);
        setComentarios(coms);
        setErro("");
      })
      .catch((e) => !cancelado && setErro(e.message))
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [id]);

  const recarregarComentarios = useCallback(async () => {
    setComentarios(await chamadosApi.listarComentarios(id));
  }, [id]);

  return { chamado, setChamado, comentarios, recarregarComentarios, carregando, erro };
}
