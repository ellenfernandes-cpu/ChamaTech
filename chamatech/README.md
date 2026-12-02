# ChamaTech

> Plataforma SaaS de suporte ao cliente (help desk) construída com microsserviços em Docker, preparada para escalar com Kubernetes e monitorada com Prometheus e Grafana.

**Disciplina:** DevOps e Engenharia de Plataforma — CEUB
**Professor:** Wagner Pequeno
**Projeto selecionado:** 1 — SaaS de suporte ao cliente

---

## 👩‍💻 Integrantes

| Nome | Área principal |
|---|---|
| Isadora | Frontend, UML e coordenação do repositório |
| Ellen | Dockerfiles, Docker Compose e Kubernetes |
| Ana Clara | Backend, Banco de Dados e Observabilidade |

---

## 🎯 Motivo da seleção do projeto

- Ferramentas de suporte ao cliente são essenciais para negócios online de qualquer tamanho e estão em alta no mercado SaaS.
- Um sistema de help desk se divide naturalmente em serviços independentes (frontend, API, banco de dados e monitoramento), o que se encaixa bem em uma arquitetura de microsserviços.
- O escopo é viável para um grupo de três pessoas e permite demonstrar na prática Docker, Kubernetes e observabilidade.
- Os chamados, usuários e métricas geram dados e carga reais para testar escalabilidade e monitoramento.

---

## 📖 Descrição

O **ChamaTech** permite que clientes abram chamados de suporte e que atendentes os gerenciem em um único lugar, com acompanhamento de status, prazos (SLA) e uma base de conhecimento para autoatendimento.

Na versão atual (branch `front-v2`), o portal ganhou uma interface nova em tons de laranja com efeito de vidro, o assistente **Chama.AI** e módulos de gestão (relatórios, agenda, implantações, treinamentos, acesso e métricas). A API recebeu apenas **adições** (rotas e tabelas novas); nenhum dado, rota ou contrato existente foi alterado.

### Funcionalidades

**Essenciais (MVP)**
- [x] Cadastro e login de usuários (cliente e atendente)
- [x] CRUD de chamados (título, descrição, prioridade, status)
- [x] Comentários e respostas nos chamados
- [x] Endpoints de saúde (`/health`) e de métricas (`/metrics`)

**Diferenciais**
- [x] Portal de FAQ com busca de artigos (autoatendimento) — agora com sugestões de artigos geradas pelo Chama.AI
- [x] Dashboard com chamados por status e tempo médio de resposta — com SLA, gráfico semanal e ranking por cliente
- [x] Chatbot por regras (palavras-chave) para dúvidas frequentes — evoluiu para o assistente **Chama.AI**
- [ ] Notificação por e-mail (MailHog em ambiente de teste) — hoje as notificações aparecem no próprio portal

**Implementado na fase 2 (branch `front-v2`)**
- [x] Front-end refeito com React + Tailwind CSS + shadcn/ui, sidebar recolhível, busca global (Ctrl+K), notificações, breadcrumbs e modo escuro
- [x] Fila de chamados em tabela (filtros, ordenação, paginação) e em kanban (arrastar muda o status)
- [x] Detalhe do chamado com linha do tempo, comentários e histórico
- [x] SLA calculado por prioridade (alta 8h, média 24h, baixa 72h) e tempo médio de resolução
- [x] Clientes: lista e ficha com os chamados de cada solicitante
- [x] Chama.AI: lembretes, anotações importantes, abrir/consultar chamados, organizar a fila e responder pela base de conhecimento
- [x] Base de conhecimento com rascunhos de artigos gerados pelo Chama.AI e publicados após revisão
- [x] Relatórios mensais (PDF pela impressão), Agenda, Implantações (kanban), Treinamentos, Acesso e perfis e Métricas (Grafana/Prometheus)
- [x] Página de login redesenhada com chama animada em SVG e fundo animado
- [ ] Login com Microsoft Entra ID e sincronização com o Outlook (dependem de um app registrado no Azure)
- [ ] Atribuição de técnico, anexos e contatos/ambiente do cliente (dependem de endpoints novos na API)

---

## 🏗️ Arquitetura

O diagrama de arquitetura em UML está em [`docs/arquitetura.md`](docs/arquitetura.md), com as imagens em `docs/img/`.

```mermaid
flowchart LR
    U[Usuário] --> F[Frontend - Nginx]
    F --> A[API - FastAPI]
    A --> D[(PostgreSQL)]
    P[Prometheus] -- coleta /metrics --> A
    G[Grafana] --> P
    A -. opcional .-> C[Claude API - Chama.AI]
```

O Chama.AI roda dentro da API (`backend/app/extras/`). Sem chave configurada ele funciona em **modo demo** (regras em português, sem custo); com `ANTHROPIC_API_KEY` ele passa a usar a Claude API, inclusive com pesquisa na web para criar artigos.

### Tecnologias

| Camada | Tecnologia |
|---|---|
| Backend | Python + FastAPI |
| Frontend | React 19 + Vite, Tailwind CSS v4, shadcn/ui, Recharts, TanStack Table + Nginx |
| Assistente de IA | Chama.AI (modo demo por regras; Claude API opcional) |
| Banco de dados | PostgreSQL (imagem oficial do Docker Hub) |
| Contêineres | Docker e Docker Compose |
| Orquestração | Kubernetes (Deployment, Service, ConfigMap, Secret, HPA) |
| Observabilidade | Prometheus + Grafana |
| CI | GitHub Actions |

---

## 📁 Estrutura do repositório

```
chamatech/
├── README.md
├── docker-compose.yml
├── .env.example
├── docs/                 # UML e decisões de arquitetura
├── backend/              # código da API + Dockerfile
│   └── app/extras/       # fase 2: Chama.AI, lembretes, implantações, treinamentos, agenda
├── frontend/             # interface + Dockerfile
│   ├── public/brand/     # logos da ChamaTech e mascote do Chama.AI
│   └── src/
│       ├── components/   # ui/ (shadcn), layout/ (sidebar, header) e brand/
│       ├── features/     # um módulo por pasta: dashboard, chamados, clientes, chama-ai...
│       └── services/     # comunicação com a API (inalterada)
├── k8s/                  # manifestos Kubernetes
├── observability/        # prometheus.yml e dashboards do Grafana
└── .github/workflows/    # pipeline de CI
```

---

## 🚀 Como executar

### Pré-requisitos
- Docker e Docker Compose
- Git
- Minikube ou kind + kubectl (para a execução no Kubernetes)

### Com Docker Compose

```bash
git clone <URL-DO-REPOSITORIO>
cd chamatech
cp .env.example .env
docker compose up --build
```

| Serviço | URL |
|---|---|
| Frontend | http://localhost:8080 |
| API | http://localhost:8000 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |

Para reconstruir só a API e o front depois de mudanças no código:

```bash
docker compose up -d --build api frontend
```

Contas de teste criadas automaticamente em ambiente de desenvolvimento: `cliente@chamatech.com` e `atendente@chamatech.com` (senha `123456`).

O Chama.AI funciona sem configuração (modo demo). Para usar a Claude API, preencha `ANTHROPIC_API_KEY` no `.env`.

### Com Kubernetes

```bash
kubectl apply -f k8s/
kubectl get pods
```

A API é executada em um Deployment com múltiplas réplicas e um HorizontalPodAutoscaler (HPA), que aumenta o número de pods conforme o uso de CPU.

---

## 📊 Observabilidade

- A API expõe métricas em `/metrics` (requisições, latência e erros).
- O Prometheus coleta essas métricas periodicamente.
- O Grafana exibe os dashboards em `observability/grafana/`.
- No portal, a página **Métricas** (perfil atendente) dá acesso direto ao Grafana e ao Prometheus.

---

## 🗂️ Divisão de tarefas

### Isadora — Frontend, UML e coordenação do repositório
- [ ] Criar o repositório privado, o quadro Kanban e organizar as branches
- [x] Construir as telas: login, lista e detalhe de chamados, FAQ e dashboard
- [x] Integrar o frontend com a API
- [ ] Elaborar o diagrama de arquitetura em UML (componentes, implantação e casos de uso)

### Ellen — Dockerfiles, Docker Compose e Kubernetes
- [x] Escrever o Dockerfile do backend
- [x] Escrever o Dockerfile do frontend (Nginx)
- [x] Criar o `docker-compose.yml` (API, banco, frontend, Prometheus e Grafana)
- [x] Escrever os manifestos Kubernetes (Deployment, Service, ConfigMap, Secret e HPA)
- [x] Refazer o front-end (tema laranja, shadcn/ui, kanban, SLA, clientes) e redesenhar a página de login
- [x] Implementar o Chama.AI e os módulos de gestão (rotas e tabelas novas na API, sem alterar as existentes)

### Ana Clara — Backend, Banco de Dados e Observabilidade
- [x] Modelar o banco de dados (usuários, chamados, comentários e artigos de FAQ)
- [x] Implementar a API: autenticação e CRUD de chamados
- [x] Criar os endpoints `/health` e `/metrics`
- [x] Configurar o Prometheus e os dashboards do Grafana
- [x] Criar o pipeline de CI com GitHub Actions

### Tarefas coletivas
- [ ] Convidar `wagnerpequeno-sudo` para o repositório privado
- [ ] Manter o README e a pasta `docs/` atualizados
- [ ] Revisar os Pull Requests entre as integrantes
- [ ] Preparar e realizar a apresentação final (as três apresentam)

---

## 🔀 Fluxo de trabalho com Git

| Branch | Finalidade |
|---|---|
| `main` | Versão estável, pronta para entrega |
| `develop` | Integração das funcionalidades |
| `feature/<nome>` | Uma branch por tarefa |
| `integracao` | Integração atual do frontend, backend e infraestrutura |
| `front-v2` | Novo front-end, Chama.AI e módulos de gestão (Pull Request #4 para `integracao`) |

**Regras do grupo**
1. Nunca commitar direto na `main`.
2. Todo Pull Request precisa de revisão de outra integrante.
3. Mensagens de commit no padrão: `feat:`, `fix:`, `docs:`, `chore:`.
4. Nenhuma senha ou chave no repositório (usar `.env` e Secrets do Kubernetes).

---

## 📅 Cronograma

| Etapa | Responsável | Prazo |
|---|---|---|
| Repositório, README e quadro Kanban | Isadora | 20/11/2026 |
| API mínima com `/health` e modelagem do banco | Ana Clara | 25/11/2026 |
| Dockerfiles e Docker Compose (API, banco e frontend) | Ellen | 27/11/2026 |
| Pipeline de CI | Ana Clara | 30/11/2026 |
| CRUD de chamados e frontend integrados | Isadora e Ana Clara | 02/12/2026 |
| Prometheus e Grafana | Ana Clara e Ellen | 03/12/2026 |
| Manifestos Kubernetes e HPA | Ellen | 04/12/2026 |
| Novo front-end, Chama.AI, módulos de gestão e novo login (PR #4) | Ellen | 02/12/2026 ✅ |
| Diagrama UML e documentação final | Isadora | 07/12/2026 |
| Ensaio geral da apresentação | Todas | 08/12/2026 |
| **Apresentação final** | Todas | **09/12/2026** |

---

## 📚 Referências

- Docker Docs — https://docs.docker.com
- Kubernetes Docs — https://kubernetes.io/docs
- Prometheus Docs — https://prometheus.io/docs
- Grafana Docs — https://grafana.com/docs
- FastAPI Docs — https://fastapi.tiangolo.com
- React Docs — https://react.dev
- Tailwind CSS Docs — https://tailwindcss.com/docs
- shadcn/ui — https://ui.shadcn.com
- Recharts — https://recharts.org
- TanStack Table — https://tanstack.com/table
- Claude API Docs — https://docs.claude.com

---

## 📄 Licença

Projeto acadêmico desenvolvido para a disciplina de DevOps do CEUB.
