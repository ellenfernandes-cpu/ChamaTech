export const formatarData = (data) => new Date(data).toLocaleDateString("pt-BR");

export const formatarDataHora = (data) =>
  new Date(data).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

export function tempoRelativo(data) {
  const diff = Date.now() - new Date(data).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h}h`;
  const d = Math.round(h / 24);
  return d === 1 ? "ontem" : `há ${d} dias`;
}
