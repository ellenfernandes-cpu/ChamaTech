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

## Fase 2 (rotas novas — nenhuma rota existente mudou)

Código em `backend/app/extras/`. Tabelas novas: `lembretes`, `faq_sugestoes`, `implantacoes`, `treinamentos`, `agenda_eventos`.

### Chama.AI
- POST /ia/chat — `{ mensagem, historico, tz_offset_min }` → `{ resposta, acoes[], modo }`. Ferramentas: lembretes, abrir/consultar chamado, organizar fila (SLA + prioridade), mudar status (atendente), buscar na base e sugerir artigo.
- GET /ia/status — modo atual (`demo` ou `claude`) e o prompt padrão de artigos.
- Modo demo (padrão): regras em português, sem custo. Para usar a Claude API, defina `ANTHROPIC_API_KEY` (e opcionalmente `CHAMAAI_MODEL`) no ambiente da API. Os prompts ficam em `app/extras/prompts.py`.

### Lembretes
- GET/POST /lembretes, PATCH/DELETE /lembretes/{id}
- GET /lembretes/vencidos — o front consulta a cada 30 s e avisa (toast + notificação do navegador).

### Base de conhecimento com IA
- GET /faq/sugestoes (atendente) — rascunhos gerados pelo Chama.AI
- POST /faq/sugestoes — `{ pergunta }` gera um rascunho com o prompt padrão (com pesquisa na web no modo Claude)
- POST /faq/sugestoes/{id}/publicar (atendente) — cria um artigo NOVO em /faq
- DELETE /faq/sugestoes/{id} (atendente)

### Gestão (atendente)
- /implantacoes, /treinamentos, /agenda — GET, POST, PATCH /{id}, DELETE /{id}
- GET /usuarios — lista somente leitura
