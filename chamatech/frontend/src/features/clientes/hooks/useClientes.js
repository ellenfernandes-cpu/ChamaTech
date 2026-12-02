import { useMemo } from "react";
import { useChamados } from "@/features/chamados/hooks/useChamados";
import { situacaoSla } from "@/features/chamados/lib/sla";

// A API ainda não tem a entidade "cliente": agrupamos os chamados pelo solicitante.
export function useClientes() {
  const { chamados, carregando, erro } = useChamados();

  const clientes = useMemo(() => {
    const mapa = new Map();
    for (const c of chamados) {
      const item = mapa.get(c.usuarioNome) ?? {
        nome: c.usuarioNome,
        chamados: [],
        abertos: 0,
        emAndamento: 0,
        resolvidos: 0,
        slaEstourado: 0,
        ultimo: c.atualizadoEm,
      };
      item.chamados.push(c);
      if (c.status === "aberto") item.abertos++;
      if (c.status === "em_andamento") item.emAndamento++;
      if (c.status === "resolvido") item.resolvidos++;
      if (situacaoSla(c).situacao === "estourado") item.slaEstourado++;
      if (new Date(c.atualizadoEm) > new Date(item.ultimo)) item.ultimo = c.atualizadoEm;
      mapa.set(c.usuarioNome, item);
    }
    return [...mapa.values()].sort((a, b) => b.chamados.length - a.chamados.length);
  }, [chamados]);

  return { clientes, carregando, erro };
}
