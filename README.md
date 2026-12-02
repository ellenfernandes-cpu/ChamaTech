# ChamaTech
> Plataforma SaaS de suporte ao cliente (help desk) construída em contêineres Docker, preparada para escalar com Kubernetes e monitorada com Prometheus e Grafana.

🔗 **Acesse o sistema:** https://ate-coating-emerging-marvel.trycloudflare.com/

- **Instituição/Curso:** CEUB — Análise e Desenvolvimento de Sistemas
- **Disciplina:** DevOps 
- **Professor:** Wagner Pequeno
- **Projeto selecionado:** 1 — SaaS de suporte ao cliente
---
## Sumário
1. [Integrantes](#1-integrantes)
2. [Sobre o projeto](#2-sobre-o-projeto)
3. [Funcionalidades](#3-funcionalidades)
4. [Arquitetura](#4-arquitetura)
5. [Tecnologias](#5-tecnologias)
6. [Estrutura do repositório](#6-estrutura-do-repositório)
7. [Banco de dados](#7-banco-de-dados)
8. [API](#8-api)
9. [Segurança](#9-segurança)
10. [Variáveis de ambiente](#10-variáveis-de-ambiente)
11. [Como executar com Docker Compose](#11-como-executar-com-docker-compose)
12. [Como executar no Kubernetes](#12-como-executar-no-kubernetes)
13. [Observabilidade](#13-observabilidade)
14. [Integração contínua (CI)](#14-integração-contínua-ci)
15. [Fluxo de trabalho com Git](#15-fluxo-de-trabalho-com-git)
16. [Solução de problemas](#16-solução-de-problemas)
17. [Cronograma](#17-cronograma)
18. [Referências](#18-referências)
---
## 1. Integrantes
| Nome | Área principal |
|---|---|
| Isadora | Frontend, UML e coordenação do repositório |
| Ellen | Dockerfiles, Docker Compose e Kubernetes |
| Ana Clara | Backend, banco de dados e observabilidade |
---
## 2. Sobre o projeto
O **ChamaTech** permite que clientes abram chamados de suporte e que atendentes os gerenciem em um único lugar, com acompanhamento de status e prioridade, histórico de comentários e uma base de conhecimento (FAQ) para autoatendimento.
### Por que este projeto?
- Ferramentas de suporte ao cliente são essenciais para negócios de qualquer tamanho e estão em alta no mercado SaaS.
- Um help desk se divide naturalmente em serviços independentes (frontend, API, banco e monitoramento), o que se encaixa em uma arquitetura de microsserviços.
- O escopo é viável para um grupo de três pessoas e permite demonstrar Docker, Kubernetes e observabilidade na prática.
- Chamados, usuários e métricas geram dados e carga reais para testar escalabilidade e monitoramento.
---
## 3. Funcionalidades
**Implementadas**
- [x] Cadastro e login de usuários (perfis `cliente` e `atendente`)
- [x] Autenticação com JWT
- [x] Abertura e listagem de chamados (título, descrição, prioridade, status)
- [x] Alteração de status do chamado (somente atendente)
- [x] Comentários nos chamados
- [x] FAQ com busca por texto e filtro por categoria
- [x] Dashboard com chamados por status, por prioridade e evolução dos últimos 7 dias
- [x] Endpoints de saúde (`/health`) e de métricas (`/metrics`)
**Planejadas / em avaliação**
- [ ] SLA e tempo médio de resposta (exige novos campos no banco)
- [ ] Atribuição de chamado a um atendente responsável
- [ ] Notificação por e-mail (MailHog em ambiente de teste)
- [ ] Chatbot por regras (verificar o estado na branch `front-v2`)
---
## 4. Arquitetura
```mermaid
flowchart LR
    U[Usuário] --> F[Frontend<br/>React + Nginx]
    F -- "/api/*" --> A[API<br/>FastAPI]
    A --> D[(PostgreSQL)]
    P[Prometheus] -- "coleta /metrics" --> A
    G[Grafana] --> P
```
**Decisões de arquitetura**
| Decisão | Motivo |
|---|---|
| O frontend chama `/api` e o Nginx repassa para a API | Evita CORS e esconde o endereço interno da API |
| Os serviços se encontram pelo **nome** (`db`, `api`) | A mesma configuração funciona no Compose e no Kubernetes |
| Duas redes Docker (`backend` e `frontend`) | O frontend não enxerga o banco; somente a API |
| Dockerfiles multi-stage | Imagens menores e com menos superfície de ataque |
| Segredos fora do Git (`.env` e `Secret`) | Nenhuma senha ou chave versionada |
| Variável `DATABASE_URL` | O código é o mesmo em qualquer ambiente |
Os diagramas UML (componentes, implantação e casos de uso) ficam em [`docs/arquitetura.md`](docs/arquitetura.md).
---
## 5. Tecnologias
| Camada | Tecnologia |
|---|---|
| Backend | Python, FastAPI, SQLAlchemy, Pydantic |
| Autenticação | JWT (python-jose) e bcrypt (passlib) |
| Frontend | React + Vite, servido por Nginx |
| Banco de dados | PostgreSQL 16 (SQLite apenas em desenvolvimento local) |
| Contêineres | Docker e Docker Compose |
| Orquestração | Kubernetes (Deployment, Service, ConfigMap, Secret, PVC, HPA) |
| Observabilidade | Prometheus e Grafana |
| CI | GitHub Actions |
---
## 6. Estrutura do repositório
```
chamatech/
├── README.md
├── docker-compose.yml
├── .env.example
├── docs/
│   ├── arquitetura.md        # UML e decisões de arquitetura
│   ├── api.md                # endpoints da API
│   ├── banco.md              # modelagem do banco
│   └── observabilidade.md    # métricas e dashboard
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py           # rotas, métricas e dados iniciais
│       ├── database.py       # engine e sessão do SQLAlchemy
│       ├── models.py         # tabelas
│       ├── schemas.py        # validação (Pydantic)
│       └── auth.py           # hash de senha e JWT
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── pages/            # Login, Chamados, Dashboard, FAQ...
│       ├── services/         # api.js (API real) e mock.js (dados simulados)
│       ├── context/          # estado de autenticação
│       └── utils/
├── k8s/                      # manifestos Kubernetes (numerados)
├── observability/
│   ├── prometheus.yml
│   └── grafana/
└── .github/workflows/ci.yml  # pipeline de CI
```
---
## 7. Banco de dados
O banco é relacional e modelado com SQLAlchemy ORM. Em Docker e Kubernetes usa **PostgreSQL**; sem a variável `DATABASE_URL`, a aplicação cai em um arquivo SQLite local, útil para desenvolver sem contêineres.
As tabelas são criadas automaticamente na inicialização da API (`Base.metadata.create_all`).
### Tabelas
**`usuarios`**
| Campo | Tipo | Observação |
|---|---|---|
| id | inteiro | chave primária |
| nome | texto (120) | obrigatório |
| email | texto (150) | único, indexado |
| senha_hash | texto (255) | hash bcrypt, nunca a senha |
| perfil | texto (30) | `cliente` ou `atendente` |
| telefone, cargo, setor, matricula | texto | opcionais |
| criado_em | data/hora (UTC) | |
**`chamados`**
| Campo | Tipo | Observação |
|---|---|---|
| id | inteiro | chave primária |
| titulo | texto (200) | obrigatório |
| descricao | texto longo | obrigatório |
| prioridade | texto (20) | `baixa`, `media` ou `alta` |
| status | texto (30) | `aberto`, `em_andamento` ou `resolvido` |
| usuario_id | inteiro | FK → `usuarios.id` (autor) |
| criado_em, atualizado_em | data/hora (UTC) | `atualizado_em` muda a cada alteração |
**`comentarios`**
| Campo | Tipo | Observação |
|---|---|---|
| id | inteiro | chave primária |
| texto | texto longo | obrigatório |
| chamado_id | inteiro | FK → `chamados.id` |
| usuario_id | inteiro | FK → `usuarios.id` (autor) |
| criado_em | data/hora (UTC) | |
**`faq`**
| Campo | Tipo | Observação |
|---|---|---|
| id | inteiro | chave primária |
| pergunta | texto (255) | |
| resposta | texto longo | |
| categoria | texto (80) | padrão `Geral` |
### Relacionamentos
- Um usuário possui vários chamados (1:N).
- Um chamado possui vários comentários (1:N). Ao apagar o chamado, seus comentários são apagados (`cascade delete-orphan`).
- Um usuário escreve vários comentários (1:N).
### Dados iniciais
Ao iniciar, a API cadastra os artigos do FAQ se a tabela estiver vazia. Fora de `production` (`APP_ENV` diferente de `production`), cria também duas contas de teste:
| Perfil | E-mail | Senha |
|---|---|---|
| Cliente | `cliente@chamatech.com` | `123456` |
| Atendente | `atendente@chamatech.com` | `123456` |
> Essas contas existem **somente** para desenvolvimento e demonstração. Nunca use essas credenciais em produção.
### Persistência
- **Docker Compose:** volume nomeado `db_data`.
- **Kubernetes:** `PersistentVolumeClaim` de 1 Gi, com `strategy: Recreate` no Deployment do banco para que dois pods nunca usem o mesmo disco.
Detalhes adicionais em [`docs/banco.md`](docs/banco.md).
---
## 8. API
Documentação interativa (Swagger UI) em `http://localhost:8000/docs`.
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/health` | público | Verifica se a API está no ar |
| GET | `/metrics` | público | Métricas no formato Prometheus |
| POST | `/auth/register` | público | Cria um usuário com perfil `cliente` |
| POST | `/auth/login` | público | Retorna o token JWT e os dados do usuário |
| GET | `/chamados` | autenticado | Lista chamados (cliente vê só os seus; atendente vê todos). Aceita `status_filtro` |
| POST | `/chamados` | autenticado | Abre um chamado |
| GET | `/chamados/{id}` | autenticado | Detalha um chamado |
| PATCH | `/chamados/{id}` | atendente | Altera o status |
| GET | `/chamados/{id}/comentarios` | autenticado | Lista os comentários |
| POST | `/chamados/{id}/comentarios` | autenticado | Adiciona um comentário |
| GET | `/faq` | público | Lista artigos. Aceita `busca` e `categoria` |
Rotas autenticadas exigem o cabeçalho `Authorization: Bearer <token>`.
**Exemplo — login**
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "cliente@chamatech.com", "senha": "123456"}'
```
**Exemplo — abrir chamado**
```bash
curl -X POST http://localhost:8000/chamados \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"titulo": "Erro ao acessar o sistema", "descricao": "A tela retorna erro após o login.", "prioridade": "alta"}'
```
**Códigos de resposta mais comuns**
| Código | Quando acontece |
|---|---|
| 201 | Recurso criado |
| 400 | E-mail já cadastrado |
| 401 | Credenciais incorretas ou sessão inválida/expirada |
| 403 | Sem permissão (chamado de outro usuário ou alteração de status por cliente) |
| 404 | Chamado não encontrado |
| 422 | Dados inválidos (validação do Pydantic) |
Detalhes em [`docs/api.md`](docs/api.md).
---
## 9. Segurança
- **Senhas** armazenadas apenas como hash **bcrypt**.
- **Sessão** com **JWT** (HS256), válido por 24 horas.
- **Validação de entrada** com Pydantic (e-mail válido, tamanho mínimo de senha, prioridade e status restritos a valores permitidos).
- **Autorização por dono do dado:** cliente só acessa os próprios chamados; só atendente altera status.
- **Respostas controladas:** a API devolve `autor_nome` e nunca o objeto de usuário completo (o hash não sai pela API).
- **Contêiner sem root:** a API roda com um usuário comum (`appuser`).
- **Segredos fora do Git:** `.env` está no `.gitignore`; no Kubernetes usa-se `Secret`.
- **Produção:** com `APP_ENV=production`, a API **exige** `SECRET_KEY` e `FRONTEND_ORIGINS` e não cria as contas de teste.
- **CORS:** restrito às origens configuradas em `FRONTEND_ORIGINS`.
---
## 10. Variáveis de ambiente
### Backend e infraestrutura (`.env`)
| Variável | Para que serve | Exemplo |
|---|---|---|
| `APP_ENV` | Ambiente (`dev`, `k8s`, `production`) | `dev` |
| `POSTGRES_DB` | Nome do banco | `chamatech` |
| `POSTGRES_USER` | Usuário do banco | `chamatech` |
| `POSTGRES_PASSWORD` | Senha do banco | *(defina a sua)* |
| `DATABASE_URL` | URL de conexão da API com o banco | `postgresql://usuario:senha@db:5432/chamatech` |
| `SECRET_KEY` | Chave que assina os tokens JWT | *(gere uma chave forte)* |
| `FRONTEND_ORIGINS` | Origens autorizadas no CORS (separadas por vírgula) | `http://localhost:5173` |
| `GRAFANA_ADMIN_USER` | Usuário do Grafana | `admin` |
| `GRAFANA_ADMIN_PASSWORD` | Senha do Grafana | *(defina a sua)* |
> `db` na `DATABASE_URL` é o **nome do serviço** no Compose e no Kubernetes.
Para gerar uma `SECRET_KEY` forte:
```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```
### Frontend (build)
| Variável | Para que serve |
|---|---|
| `VITE_USE_MOCK` | `true` usa dados simulados no navegador; `false` usa a API real |
| `VITE_API_URL` | Endereço da API (`/api` na imagem Docker, que passa pelo Nginx) |
---
## 11. Como executar com Docker Compose
### Pré-requisitos
- Docker e Docker Compose
- Git
### Passo a passo
```bash
git clone https://github.com/ellenfernandes-cpu/ChamaTech.git
cd ChamaTech/chamatech
cp .env.example .env        # edite as senhas e a SECRET_KEY
docker compose up --build
```
Em segundo plano: `docker compose up -d --build`.
### Endereços
| Serviço | URL |
|---|---|
| Frontend | http://localhost:8080 |
| API | http://localhost:8000 |
| Documentação da API | http://localhost:8000/docs |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |
### Comandos úteis
| Comando | O que faz |
|---|---|
| `docker compose ps` | Mostra o estado de cada contêiner |
| `docker compose logs -f api` | Acompanha os logs da API |
| `docker compose down` | Para e remove contêineres e redes (os dados ficam) |
| `docker compose down -v` | Igual ao anterior, mas **apaga também os volumes (o banco)** |
| `docker exec -it chamatech-db psql -U chamatech` | Abre o terminal SQL do banco |
### Como o Compose organiza os serviços
- **`db`**: PostgreSQL com volume `db_data` e healthcheck (`pg_isready`).
- **`api`**: só inicia quando o banco está saudável (`depends_on` com `service_healthy`).
- **`frontend`**: Nginx servindo o React e repassando `/api` para a API.
- **`prometheus`** e **`grafana`**: monitoramento, ambos na rede `backend`.
---
## 12. Como executar no Kubernetes
Os manifestos em `k8s/` são numerados para serem aplicados na ordem certa.
| Arquivo | O que cria |
|---|---|
| `00-namespace.yaml` | Namespace `chamatech` |
| `01-configmap.yaml` | Configurações não sensíveis |
| `02-postgres.yaml` | Banco (PVC, Deployment e Service) |
| `03-api.yaml` | API (Deployment com 2 réplicas e Service) |
| `04-api-hpa.yaml` | HorizontalPodAutoscaler (2 a 6 pods, alvo de 50% de CPU) |
| `05-frontend.yaml` | Frontend (Deployment e Service NodePort) |
| `exemplos/secret.example.yaml` | Modelo de Secret (não é aplicado automaticamente) |
### Pré-requisitos
- Minikube ou kind
- kubectl
### Passo a passo (Minikube)
```bash
# 1. Subir o cluster e ativar o metrics-server (necessário para o HPA)
minikube start
minikube addons enable metrics-server
# 2. Criar o namespace
kubectl apply -f k8s/00-namespace.yaml
# 3. Criar o Secret (as senhas ficam fora do Git)
kubectl create secret generic chamatech-secret -n chamatech \
  --from-literal=POSTGRES_USER=chamatech \
  --from-literal=POSTGRES_PASSWORD=sua-senha \
  --from-literal=DATABASE_URL=postgresql://chamatech:sua-senha@db:5432/chamatech \
  --from-literal=SECRET_KEY=sua-chave-secreta-forte
# 4. Aplicar o restante
kubectl apply -f k8s/
# 5. Conferir
kubectl get pods,svc,hpa -n chamatech
minikube service frontend -n chamatech    # abre o frontend no navegador
```
> O Secret precisa conter a `SECRET_KEY`: o Deployment da API a lê dele.
As imagens `ellenfer/chamatech-api` e `ellenfer/chamatech-frontend` são baixadas do Docker Hub. Para usar imagens construídas localmente, construa-as, carregue no cluster (`minikube image load ...` ou `kind load docker-image ...`) e ajuste o campo `image` nos manifestos.
### Testar o escalonamento automático (HPA)
```bash
# Gera carga na API
kubectl run carga -n chamatech --rm -it --image=busybox -- \
  sh -c "while true; do wget -q -O- http://api:8000/health; done"
# Em outro terminal, acompanhe as réplicas aumentando
kubectl get hpa -n chamatech -w
```
### Recursos importantes dos manifestos
- **Probes:** `readinessProbe` (só recebe tráfego quando pronto) e `livenessProbe` (reinicia se travar), ambas em `/health`.
- **Resources:** a API declara `requests` e `limits` de CPU e memória; sem `requests` de CPU o HPA não consegue calcular a utilização.
- **Banco:** `strategy: Recreate` e volume persistente.
---
## 13. Observabilidade
### Métricas expostas pela API
| Métrica | Tipo | Rótulos | O que mede |
|---|---|---|---|
| `http_requests_total` | Counter | `method`, `path`, `status` | Total de requisições |
| `http_request_duration_seconds` | Histogram | `method`, `path` | Latência das requisições |
### Fluxo
1. A API expõe as métricas em `/metrics`.
2. O Prometheus coleta a cada 15 segundos (`observability/prometheus.yml`). O alvo deve ser o serviço **`api:8000`**.
3. O Grafana lê o Prometheus (datasource provisionado) e exibe o painel **ChamaTech API - Monitoramento**.
### Painéis do dashboard
| Painel | Consulta (PromQL) |
|---|---|
| Requisições por segundo | `sum(rate(http_requests_total[1m])) by (path)` |
| Latência p95 | `histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le, path))` |
| Erros 4xx e 5xx | `sum(rate(http_requests_total{status=~"4..\|5.."}[1m])) by (status, path)` |
### Verificação rápida
- Prometheus → **Status → Targets**: o alvo da API deve estar **UP**.
- Grafana → pasta **ChamaTech**: o dashboard deve aparecer provisionado.
Mais detalhes em [`docs/observabilidade.md`](docs/observabilidade.md).
---
## 14. Integração contínua (CI)
O GitHub Actions (`.github/workflows/ci.yml`) roda em `push` e `pull_request` para `main` e `develop`:
1. Faz o checkout do código.
2. Constrói a imagem do backend.
3. Constrói a imagem do frontend.
4. Valida o `docker-compose.yml` (`docker compose config --quiet`).
> Evolução prevista: adicionar testes automatizados e lint ao pipeline.
---
## 15. Fluxo de trabalho com Git
| Branch | Finalidade |
|---|---|
| `main` | Versão estável, pronta para entrega |
| `develop` | Integração das funcionalidades |
| `feature/<nome>` | Uma branch por tarefa |
**Regras do grupo**
1. Nunca commitar direto na `main`.
2. Todo Pull Request precisa de revisão de outra integrante.
3. Mensagens de commit no padrão `feat:`, `fix:`, `docs:`, `chore:`.
4. Nenhuma senha ou chave no repositório (usar `.env` e Secrets do Kubernetes).
---
## 16. Solução de problemas
| Sintoma | Causa provável | O que fazer |
|---|---|---|
| API não sobe e o log reclama de `SECRET_KEY` ou `FRONTEND_ORIGINS` | `APP_ENV=production` sem essas variáveis | Defina as duas no `.env` ou use `APP_ENV=dev` |
| API reinicia e não conecta ao banco | Banco ainda não está pronto ou `DATABASE_URL` incorreta | `docker compose logs db` e confira o `.env` (o host deve ser `db`) |
| Frontend abre, mas as chamadas falham | API fora do ar ou `VITE_API_URL` incorreta | `docker compose ps` e `docker compose logs api` |
| Login retorna 401 | E-mail ou senha incorretos | Use as contas de teste (apenas em `dev`) |
| Prometheus mostra o alvo como DOWN | Nome do serviço incorreto no `prometheus.yml` | Use `api:8000` |
| Grafana sem dashboard | JSON fora da pasta montada | Coloque o arquivo em `observability/grafana/dashboards/` |
| Pod da API em `CreateContainerConfigError` | Secret sem alguma chave | Recrie o Secret com todas as chaves, inclusive `SECRET_KEY` |
| HPA mostra `<unknown>` de CPU | metrics-server desativado | `minikube addons enable metrics-server` |
| Dados do banco sumiram | `docker compose down -v` apaga o volume | Evite `-v` quando quiser manter os dados |
---
## 17. Cronograma
| Etapa | Prazo |
| --- | --- |
| CRUD de chamados e frontend integrados | 14/11/2026 |
| Prometheus e Grafana | 22/11/2026 |
| Manifestos Kubernetes e HPA | 24/11/2026 |
| Diagrama UML e documentação final | 27/11/2026 |
| Ensaio geral da apresentação | 01/12/2026 |
| Apresentação final | 02/12/2026 |
---
## 18. Referências
- Docker — https://docs.docker.com
- Kubernetes — https://kubernetes.io/docs
- Prometheus — https://prometheus.io/docs
- Grafana — https://grafana.com/docs
- FastAPI — https://fastapi.tiangolo.com
- SQLAlchemy — https://docs.sqlalchemy.org
- Pydantic — https://docs.pydantic.dev
---
## Licença
Projeto acadêmico desenvolvido para a disciplina de DevOps.
