// Acesso às rotas novas (fase 2). Elas existem só no backend real,
// então no modo simulado (VITE_USE_MOCK=true) devolvem um erro amigável.
import { USAR_MOCK } from "@/config";
import { requisicao } from "@/services/api";

export const PRECISA_BACKEND = "Este módulo usa o backend. Rode com VITE_USE_MOCK=false (ou pelo Docker).";

export function api(caminho, opcoes) {
  if (USAR_MOCK) return Promise.reject(new Error(PRECISA_BACKEND));
  return requisicao(caminho, opcoes);
}
