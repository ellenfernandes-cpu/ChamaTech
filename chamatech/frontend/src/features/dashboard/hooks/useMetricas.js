import { useMemo } from "react";
import { duracaoResolucaoMs, situacaoSla } from "@/features/chamados/lib/sla";

const DIA = 24 * 60 * 60 * 1000;

function chaveDia(d) {
  const x = new Date(d);
  return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
}

function inicioSemana(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); // segunda-feira
  return x;
}

// Todas as métricas do dashboard calculadas a partir da lista de chamados.
export function useMetricas(chamados) {
  return useMemo(() => {
    const porStatus = { aberto: 0, em_andamento: 0, resolvido: 0 };
    let slaEstourado = 0;
    let slaEmRisco = 0;
    let slaCumpridos = 0;
    const duracoes = [];
    const clientes = new Map();

    for (const c of chamados) {
      porStatus[c.status] = (porStatus[c.status] ?? 0) + 1;
      const { situacao } = situacaoSla(c);
      if (situacao === "estourado") slaEstourado++;
      if (situacao === "em_risco") slaEmRisco++;
      if (situacao === "cumprido") slaCumpridos++;
      const dur = duracaoResolucaoMs(c);
      if (dur != null) duracoes.push(dur);

      const cli = clientes.get(c.usuarioNome) ?? { nome: c.usuarioNome, total: 0, pendentes: 0 };
      cli.total++;
      if (c.status !== "resolvido") cli.pendentes++;
      clientes.set(c.usuarioNome, cli);
    }

    const resolvidos = porStatus.resolvido;
    const percentualSla = resolvidos ? Math.round((slaCumpridos / resolvidos) * 100) : null;
    const tempoMedioMs = duracoes.length ? duracoes.reduce((a, b) => a + b, 0) / duracoes.length : null;

    // Últimos 7 dias
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const dias = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(hoje.getTime() - (6 - i) * DIA);
      return {
        chave: chaveDia(d),
        rotulo: d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit" }).replace(".", ""),
        abertos: 0,
        resolvidos: 0,
      };
    });
    const mapaDias = new Map(dias.map((d) => [d.chave, d]));

    // Últimas 8 semanas
    const semanaAtual = inicioSemana(new Date());
    const semanas = Array.from({ length: 8 }, (_, i) => {
      const d = new Date(semanaAtual.getTime() - (7 - i) * 7 * DIA);
      return { inicio: d.getTime(), rotulo: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), abertos: 0, resolvidos: 0 };
    });
    const semanaDe = (data) => semanas.find((s) => s.inicio === inicioSemana(data).getTime());

    for (const c of chamados) {
      const dAbertura = mapaDias.get(chaveDia(c.criadoEm));
      if (dAbertura) dAbertura.abertos++;
      const sAbertura = semanaDe(c.criadoEm);
      if (sAbertura) sAbertura.abertos++;
      if (c.status === "resolvido") {
        const dRes = mapaDias.get(chaveDia(c.atualizadoEm));
        if (dRes) dRes.resolvidos++;
        const sRes = semanaDe(c.atualizadoEm);
        if (sRes) sRes.resolvidos++;
      }
    }

    const pendentes = chamados.filter((c) => c.status !== "resolvido");
    const atencao = pendentes
      .map((c) => ({ chamado: c, sla: situacaoSla(c) }))
      .filter((x) => x.sla.situacao === "estourado" || x.sla.situacao === "em_risco")
      .sort((a, b) => a.sla.restanteMs - b.sla.restanteMs);

    return {
      total: chamados.length,
      porStatus,
      pendentes: pendentes.length,
      slaEstourado,
      slaEmRisco,
      percentualSla,
      tempoMedioMs,
      dias,
      semanas,
      porCliente: [...clientes.values()].sort((a, b) => b.total - a.total),
      atencao,
      recentes: [...chamados].sort((a, b) => new Date(b.atualizadoEm) - new Date(a.atualizadoEm)).slice(0, 6),
    };
  }, [chamados]);
}
