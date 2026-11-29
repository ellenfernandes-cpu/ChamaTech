# Modelagem do Banco de Dados — ChamaTech

O banco de dados relacional foi modelado com SQLAlchemy ORM (compatível com PostgreSQL em produção/Docker e SQLite em desenvolvimento local).

## Tabelas e Relacionamentos

### 1. usuarios
Armazena clientes, atendentes e administradores. As senhas são armazenadas exclusivamente como hash (bcrypt).
- id (PK, inteiro)
- nome (string)
- email (string, único)
- senha_hash (string)
- perfil (string: cliente, atendente, admin)
- criado_em (datetime)

### 2. chamados
Registra os tickets de suporte, prioridades, status e os vínculos com o cliente e o atendente.
- id (PK, inteiro)
- titulo (string)
- descricao (texto)
- prioridade (string: baixa, media, alta)
- status (string: aberto, em_andamento, resolvido, fechado)
- cliente_id (FK -> usuarios.id)
- atendente_id (FK -> usuarios.id, opcional)
- criado_em (datetime)
- atualizado_em (datetime)

### 3. comentarios
Armazena as interações e atualizações feitas dentro de cada chamado.
- id (PK, inteiro)
- texto (texto)
- chamado_id (FK -> chamados.id)
- autor_id (FK -> usuarios.id)
- criado_em (datetime)

### 4. artigos_faq
Base de conhecimento com perguntas frequentes para autoatendimento.
- id (PK, inteiro)
- pergunta (string)
- resposta (texto)
- categoria (string)