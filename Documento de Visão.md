# ChamaTech — Documento de Visão

- **Versão:** 1.0 · **Data:** 02/12/2026
- **Disciplina:** DevOps e Engenharia de Plataforma — CEUB 
- **Professor:** Wagner Pequeno
- **Equipe:** Isadora, Ellen e Ana Clara 
- **Base de análise:** repositório `ellenfernandes-cpu/ChamaTech` (GitHub), branch `integracao`

## 1. Introdução

### 1.1 Propósito
Este documento descreve a visão do ChamaTech: o problema que o produto resolve, para quem, quais capacidades oferece e em que estado se encontra. Serve de referência comum para a equipe, para o professor avaliador e para decisões de escopo até a apresentação final.

### 1.2 Escopo
O ChamaTech é uma plataforma SaaS de suporte ao cliente (help desk). Este documento cobre o produto como um todo: aplicação web, API, banco de dados, empacotamento em contêineres, orquestração e monitoramento. A situação das funcionalidades reflete o código da branch `integracao`; evoluções de interface em outras branches não foram consideradas.

### 1.3 Definições e siglas
| Termo | Significado |
| --- | --- |
| Chamado | Solicitação de suporte aberta por um cliente (título, descrição, prioridade e status) |
| Atendente | Usuário que acompanha e responde chamados |
| SLA | Acordo de nível de serviço: prazos esperados de resposta e resolução |
| MVP | Versão mínima viável do produto |
| JWT | JSON Web Token, usado para autenticar as requisições à API |
| HPA | HorizontalPodAutoscaler, componente do Kubernetes que ajusta o número de réplicas |
| Observabilidade | Capacidade de entender o comportamento do sistema por métricas, aqui com Prometheus e Grafana |

## 2. Posicionamento

### 2.1 Oportunidade
Ferramentas de suporte ao cliente são essenciais para negócios de qualquer tamanho e estão em alta no mercado SaaS. Um help desk se divide naturalmente em serviços independentes (interface, API, banco e monitoramento), o que o torna adequado para demonstrar uma arquitetura em contêineres, escalável e observável.

### 2.2 Declaração do problema
| Item | Descrição |
| --- | --- |
| O problema de | solicitações de suporte dispersas (e-mail, mensagens, conversas informais), sem histórico, prioridade ou status visível |
| afeta | clientes que não sabem como seu pedido está andando e atendentes que não sabem o que atender primeiro |
| cujo impacto é | respostas demoradas, retrabalho, perda de informação e falta de dados para melhorar o atendimento |
| uma solução bem-sucedida seria | um ponto único onde o cliente abre e acompanha chamados, o atendente os gerencia e ambos conversam no próprio chamado |

### 2.3 Declaração de posição do produto
Para **pequenas e médias equipes de suporte** que precisam organizar o atendimento, o **ChamaTech** é uma **plataforma de help desk** que centraliza chamados, comentários e uma base de perguntas frequentes, com acompanhamento de status e prioridade. Seu diferencial, no contexto deste projeto, é ser entregue como um conjunto de serviços em contêineres, pronto para escalar em Kubernetes e monitorado desde o início.

## 3. Partes interessadas e usuários

### 3.1 Perfis
| Perfil | Descrição | Principais objetivos |
| --- | --- | --- |
| Cliente | Pessoa que precisa de ajuda | Abrir chamados, acompanhar status, complementar informações, consultar o FAQ |
| Atendente | Profissional de suporte | Ver todos os chamados, alterar status, responder nos comentários |
| Equipe de desenvolvimento | Isadora, Ellen e Ana Clara | Entregar o sistema funcionando, documentado e demonstrável |
| Professor avaliador | Wagner Pequeno | Avaliar o uso de Docker, Kubernetes, observabilidade e CI |

### 3.2 Necessidades principais
| Necessidade | Prioridade | Como o produto atende |
| --- | --- | --- |
| Registrar um problema com prioridade | Alta | Formulário de novo chamado (título, descrição, prioridade) |
| Saber em que pé está o pedido | Alta | Status (aberto, em andamento, resolvido) e lista de chamados |
| Conversar sobre o pedido | Alta | Comentários dentro do chamado |
| Resolver dúvidas sem abrir chamado | Média | FAQ com busca e filtro por categoria |
| Ter visão geral do atendimento | Média | Dashboard com totais por status, prioridade e últimos 7 dias |
| Garantir privacidade entre clientes | Alta | Cada cliente enxerga somente os próprios chamados |

## 4. Visão geral do produto

### 4.1 Perspectiva
O produto é um sistema autônomo composto por quatro serviços: interface web, API REST, banco de dados relacional e pilha de monitoramento. Todos são executados em contêineres, localmente com Docker Compose ou em cluster com Kubernetes.

### 4.2 Resumo das capacidades
| Capacidade | Benefício |
| --- | --- |
| Cadastro, login e sessão com JWT | Acesso individual e seguro |
| Gestão de chamados e comentários | Histórico centralizado de cada atendimento |
| FAQ pesquisável | Menos chamados repetitivos |
| Dashboard de chamados | Visão rápida da carga de trabalho |
| Endpoints `/health` e `/metrics` | Verificação de saúde e coleta de métricas |
| Escalonamento automático da API | Absorve picos de uso sem intervenção manual |

### 4.3 Premissas e dependências
- A execução local exige Docker e Docker Compose; a execução em cluster exige Minikube ou kind e `kubectl`.
- O HPA depende do `metrics-server` ativo no cluster.
- As imagens da API e do frontend estão publicadas no Docker Hub (`ellenfer/chamatech-api` e `ellenfer/chamatech-frontend`).
- O frontend pode operar em modo simulado (`VITE_USE_MOCK`), sem backend, para desenvolvimento e demonstração.

## 5. Funcionalidades e situação atual
| ID | Funcionalidade | Prioridade | Situação |
| --- | --- | --- | --- |
| RF01 | Cadastro e login de usuários | MVP | Implementado. O cadastro cria apenas clientes; atendentes existem somente por carga inicial em ambiente de desenvolvimento |
| RF02 | Gestão de chamados | MVP | Parcial. Criar, listar, consultar e alterar status; não há edição de conteúdo nem exclusão |
| RF03 | Comentários nos chamados | MVP | Implementado |
| RF04 | Endpoints `/health` e `/metrics` | MVP | Implementado |
| RF05 | Portal de FAQ com busca e categoria | Diferencial | Implementado (8 artigos iniciais) |
| RF06 | Dashboard de chamados | Diferencial | Parcial. Totais por status, prioridade e evolução em 7 dias; tempo médio de resposta não existe |
| RF07 | Atualização de perfil do usuário | Complementar | Parcial. Funciona apenas no modo simulado; a API não possui o endpoint |
| RF08 | Chatbot por regras | Diferencial | Não presente na branch analisada |
| RF09 | Notificação por e-mail | Diferencial | Não presente |
| RF10 | SLA e prazos | Prevista no README | Não presente; o modelo de dados não possui campos de prazo |
| RF11 | Atribuição de atendente responsável | Prevista na documentação do banco | Não presente no modelo de dados implementado |

## 6. Requisitos não funcionais e restrições
| Categoria | Requisito | Situação atual |
| --- | --- | --- |
| Segurança | Senhas nunca em texto puro | Hash bcrypt |
| Segurança | Sessão autenticada | JWT com validade de 24 horas |
| Segurança | Acesso restrito por dono do dado | Cliente só acessa os próprios chamados; somente atendente altera status |
| Segurança | Segredos fora do repositório | `.env` no Compose e `Secret` no Kubernetes; `.env` no `.gitignore` |
| Segurança | Origens permitidas no navegador | CORS restrito; em produção a lista de origens é obrigatória |
| Escalabilidade | Crescer sob carga | API com 2 réplicas e HPA entre 2 e 6 pods (alvo de 50% de CPU) |
| Disponibilidade | Detectar e reiniciar falhas | Probes de readiness e liveness; healthchecks nos Dockerfiles |
| Persistência | Dados sobrevivem a reinícios | Volume no Compose; PVC de 1 Gi no Kubernetes; estratégia `Recreate` no banco |
| Observabilidade | Medir tráfego, latência e erros | Prometheus (coleta a cada 15 s) e painel Grafana com RPS, latência p95 e taxa de erros |
| Portabilidade | Mesmo comportamento em Compose e Kubernetes | Serviços com os mesmos nomes (`api`, `db`) nos dois ambientes |
| Manutenibilidade | Qualidade e rastreabilidade | CI no GitHub Actions (build das imagens), fluxo de branches e padrão de commits |
**Restrições:** tecnologias definidas pela disciplina (Docker, Kubernetes, Prometheus, Grafana); equipe de três pessoas; entrega final em 09/12/2026.

## 7. Arquitetura em alto nível
| Camada | Tecnologia | Responsabilidade |
| --- | --- | --- |
| Interface | React (Vite), empacotado com Nginx | Telas de login, chamados, FAQ, dashboard e perfil |
| API | Python, FastAPI | Autenticação, regras de negócio, validação e métricas |
| Banco de dados | PostgreSQL 16 (SQLite em desenvolvimento local) | Persistência de usuários, chamados, comentários e FAQ |
| Acesso a dados | SQLAlchemy e Pydantic | Mapeamento objeto-relacional e validação de entrada e saída |
| Contêineres | Docker e Docker Compose | Empacotamento e execução local |
| Orquestração | Kubernetes | Deployments, Services, ConfigMap, Secret, PVC e HPA |
| Monitoramento | Prometheus e Grafana | Coleta e visualização de métricas |
| Integração contínua | GitHub Actions | Build das imagens e validação do Compose |
**Fluxo principal:**
1. O usuário acessa a interface web.
2. A interface chama a API autenticada com token JWT.
3. A API valida os dados, aplica as regras de acesso e consulta ou grava no PostgreSQL.
4. A cada requisição, a API registra métricas de contagem e latência.
5. O Prometheus coleta essas métricas e o Grafana as exibe.

## 8. Visão dos dados
| Entidade | Finalidade | Relacionamentos |
| --- | --- | --- |
| `usuarios` | Contas de clientes e atendentes (e-mail único, senha com hash, perfil) | Um usuário tem vários chamados e vários comentários |
| `chamados` | Solicitações de suporte (título, descrição, prioridade, status, datas) | Pertence a um usuário; tem vários comentários |
| `comentarios` | Conversa dentro de cada chamado | Pertence a um chamado e a um usuário |
| `faq` | Perguntas e respostas por categoria | Independente |
O esquema é criado automaticamente na subida da API. A documentação `docs/banco.md` descreve campos que o código ainda não possui (atendente responsável, perfil administrador, status fechado) e deve ser alinhada ao modelo.

## 9. Itens não contemplados nesta versão
- Anexos em chamados.
- Recuperação automática de senha (o FAQ orienta contato com o suporte).
- Separação de dados por empresa (multi-tenant).
- Cobrança e planos.
- Aplicativo móvel nativo.
- Integração com sistemas externos.

## 10. Riscos e pendências
| Risco ou pendência | Impacto | Ação sugerida |
| --- | --- | --- |
| O Prometheus aponta para `backend:8000`, mas o serviço do Compose se chama `api` | Métricas não são coletadas e o dashboard fica vazio | Corrigir o alvo em `prometheus.yml` |
| O dashboard do Grafana está em `observability/grafana/`, mas o Compose monta `observability/grafana/dashboards` | Painel não aparece automaticamente | Mover o JSON ou ajustar o volume |
| A documentação do banco diverge do modelo implementado | Inconsistência na avaliação | Alinhar `docs/banco.md` ao `models.py` |
| Não há como criar atendentes em produção | Perfil de atendente inutilizável fora do ambiente de testes | Definir fluxo de criação ou promoção de atendentes |
| A tela de perfil depende de endpoint inexistente | Falha fora do modo simulado | Implementar o endpoint ou ocultar a tela |
| Promessas do README (SLA, tempo médio de resposta) sem suporte no modelo de dados | Expectativa maior que a entrega | Ajustar o README ou incluir campos de prazo e de primeira resposta |
| Esquema sem migrações versionadas | Mudanças futuras no banco exigem intervenção manual | Adotar uma ferramenta de migração |
| Prazo curto até a apresentação | Itens incompletos | Priorizar correções de coerência antes de novas funcionalidades |

## 11. Cronograma e responsabilidades
| Integrante | Área principal |
| --- | --- |
| Isadora | Frontend, UML e coordenação do repositório |
| Ellen | Dockerfiles, Docker Compose e Kubernetes |
| Ana Clara | Backend, banco de dados e observabilidade |
| Etapa | Prazo |
| --- | --- |
| CRUD de chamados e frontend integrados | 14/11/2026 |
| Prometheus e Grafana | 22/11/2026 |
| Manifestos Kubernetes e HPA | 24/11/2026 |
| Diagrama UML e documentação final | 27/11/2026 |
| Ensaio geral da apresentação | 01/12/2026 |
| Apresentação final | 02/12/2026 |

## 12. Critérios de sucesso
- Toda a pilha sobe com `docker compose up --build` e a aplicação é acessível no navegador.
- Um cliente consegue se cadastrar, abrir um chamado, comentar e acompanhar o status.
- Um atendente consegue visualizar todos os chamados e alterar o status.
- O Prometheus coleta as métricas da API e o Grafana exibe o painel.
- Os manifestos Kubernetes sobem a aplicação e o HPA aumenta as réplicas sob carga.
- A documentação (README, arquitetura, banco e API) corresponde ao que o código faz.

## 13. Referências
- Docker Docs — https://docs.docker.com
- Kubernetes Docs — https://kubernetes.io/docs
- Prometheus Docs — https://prometheus.io/docs
- Grafana Docs — https://grafana.com/docs
- FastAPI — https://fastapi.tiangolo.com
- SQLAlchemy — https://docs.sqlalchemy.org
- Repositório do projeto — https://github.com/ellenfernandes-cpu/ChamaTech
  
