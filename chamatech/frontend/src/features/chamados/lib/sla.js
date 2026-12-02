// SLA calculado no front-end a partir dos dados que a API já devolve
// (prioridade + criadoEm + atualizadoEm). Não grava nada na API.
// Ajuste os prazos aqui quando a regra oficial de SLA existir no backend.

export const PRAZO_SLA_HORAS = { alta: 8, media: 24, baixa: 72 };
const LIMITE_RISCO = 0.75; // a partir de 75% do prazo, o chamado entra "em risco"
const HORA = 60 * 60 * 1000;

export function prazoSla(chamado) {
  const horas = PRAZO_SLA_HORAS[chamado.prioridade] ?? PRAZO_SLA_HORAS.media;
  return new Date(new Date(chamado.criadoEm).getTime() + horas * HORA);
}

/**
 * Situação do SLA de um chamado.
 * @returns {{ situacao: "no_prazo"|"em_risco"|"estourado"|"cumprido"|"violado", restanteMs: number, prazo: Date }}
 */
export function situacaoSla(chamado, agora = Date.now()) {
  const prazo = prazoSla(chamado);
  const inicio = new Date(chamado.criadoEm).getTime();
  const total = prazo.getTime() - inicio;

  if (chamado.status === "resolvido") {
    const fim = new Date(chamado.atualizadoEm).getTime();
    return { situacao: fim <= prazo.getTime() ? "cumprido" : "violado", restanteMs: prazo.getTime() - fim, prazo };
  }

  const restanteMs = prazo.getTime() - agora;
  if (restanteMs < 0) return { situacao: "estourado", restanteMs, prazo };
  if ((agora - inicio) / total >= LIMITE_RISCO) return { situacao: "em_risco", restanteMs, prazo };
  return { situacao: "no_prazo", restanteMs, prazo };
}

export function duracaoResolucaoMs(chamado) {
  if (chamado.status !== "resolvido") return null;
  return new Date(chamado.atualizadoEm) - new Date(chamado.criadoEm);
}

export function formatarDuracao(ms) {
  if (ms == null || Number.isNaN(ms)) return "—";
  const abs = Math.abs(ms);
  const min = Math.round(abs / 60000);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 48) return `${h}h${min % 60 ? ` ${min % 60}min` : ""}`;
  return `${Math.round(h / 24)} dias`;
}
