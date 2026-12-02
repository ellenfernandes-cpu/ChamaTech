// Camada de dados do módulo. Só repassa para services/ (API real ou mock),
// sem alterar o contrato existente.
import { Servico } from "@/services";

export const chamadosApi = {
  listar: () => Servico.listarChamados(),
  buscar: (id) => Servico.buscarChamado(id),
  criar: (dados) => Servico.criarChamado(dados),
  alterarStatus: (id, status) => Servico.alterarStatus(id, status),
  listarComentarios: (id) => Servico.listarComentarios(id),
  adicionarComentario: (id, texto) => Servico.adicionarComentario(id, texto),
};
