import { Servico } from "@/services";

export const faqApi = { listar: (filtros) => Servico.listarFAQ(filtros) };
