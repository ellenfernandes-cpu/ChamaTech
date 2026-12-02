import { api } from "@/lib/api";

export const chamaAiApi = {
  conversar: (mensagem, historico) =>
    api("/ia/chat", { metodo: "POST", corpo: { mensagem, historico, tz_offset_min: new Date().getTimezoneOffset() } }),
  status: () => api("/ia/status"),
  lembretes: () => api("/lembretes"),
  criarLembrete: (dados) => api("/lembretes", { metodo: "POST", corpo: dados }),
  atualizarLembrete: (id, dados) => api(`/lembretes/${id}`, { metodo: "PATCH", corpo: dados }),
  removerLembrete: (id) => api(`/lembretes/${id}`, { metodo: "DELETE" }),
  lembretesVencidos: () => api("/lembretes/vencidos"),
};
