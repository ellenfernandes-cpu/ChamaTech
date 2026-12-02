// Constantes e formatos do domínio "chamados".
// O formato do objeto Chamado vem de services/api.js (normalizarChamado):
// { id, codigo, titulo, descricao, prioridade, status, usuarioNome, criadoEm, atualizadoEm }

export const STATUS = {
  aberto: { label: "Aberto", cor: "var(--status-aberto)", classe: "text-status-aberto bg-status-aberto/10 border-status-aberto/20" },
  em_andamento: { label: "Em andamento", cor: "var(--status-andamento)", classe: "text-amber-700 dark:text-amber-400 bg-status-andamento/15 border-status-andamento/25" },
  resolvido: { label: "Resolvido", cor: "var(--status-resolvido)", classe: "text-status-resolvido bg-status-resolvido/10 border-status-resolvido/20" },
};

export const ORDEM_STATUS = ["aberto", "em_andamento", "resolvido"];

export const PRIORIDADE = {
  alta: { label: "Alta", peso: 3, classe: "text-status-sla bg-status-sla/10 border-status-sla/20" },
  media: { label: "Média", peso: 2, classe: "text-amber-700 dark:text-amber-400 bg-status-andamento/10 border-status-andamento/20" },
  baixa: { label: "Baixa", peso: 1, classe: "text-muted-foreground bg-muted border-border" },
};
