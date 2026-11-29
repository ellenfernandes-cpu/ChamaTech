# Documentação da API — ChamaTech

A API REST do ChamaTech foi desenvolvida em FastAPI com autenticação via JWT (Bearer Token) e documentação interativa disponível em /docs (Swagger UI).

## Endpoints Principais

### Monitoramento e Saúde
- GET /health — Verifica o estado da aplicação e conexão com o banco de dados.
- GET /metrics — Expõe métricas no formato Prometheus (requisições, latência e erros).

### Autenticação (/auth)
- POST /auth/register — Cadastra um novo usuário (nome, email, senha, perfil).
- POST /auth/login — Autentica o usuário e retorna o access_token JWT.

Exemplo de requisição (POST /auth/login):
{
  "email": "cliente@chamatec.com",
  "senha": "********"
}

### Chamados (/chamados) — Requer Token JWT
- GET /chamados — Lista chamados (clientes veem apenas os seus; atendentes e administradores veem todos).
- POST /chamados — Abre um novo chamado (titulo, descricao, prioridade).
- GET /chamados/{chamado_id} — Retorna os detalhes de um chamado específico.
- PATCH /chamados/{chamado_id} — Atualiza o status do chamado (aberto, em_andamento, resolvido, fechado).

Exemplo de criação (POST /chamados):
{
  "titulo": "Erro ao acessar sistema interno",
  "descricao": "Tela retorna erro 500 após login.",
  "prioridade": "alta"
}

### Comentários (/chamados/{chamado_id}/comentarios) — Requer Token JWT
- GET /chamados/{chamado_id}/comentarios — Lista o histórico de mensagens de um chamado.
- POST /chamados/{chamado_id}/comentarios — Adiciona um comentário ao chamado (texto).