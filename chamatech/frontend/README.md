# ChamaTech — Frontend

Interface web do ChamaTech (plataforma de help desk), feita com **React + Vite** e **React Router**.

## Funcionalidades

- Cadastro e login (cliente e atendente), com mensagens de erro por campo
- **Dashboard:** KPIs (abertos, SLA estourado, tempo médio de resolução, resolvidos), gráfico semanal, distribuição por status e ranking por cliente
- **Fila de chamados:** tabela (TanStack Table) com filtros na URL + visão kanban; o atendente arrasta o card para mudar o status
- **Detalhe do chamado:** linha do tempo, comentários, histórico e espaço para anexos
- **Clientes:** lista e ficha (chamados, contatos e ambiente) a partir dos solicitantes
- Busca global (Ctrl+K), notificações no portal, sidebar recolhível, breadcrumbs e modo escuro
- **Chama.AI** (pet no canto de todas as telas + página própria): lembretes, anotações importantes, abrir/consultar chamados, organizar a fila e responder pela base; quando falta resposta, gera rascunho de artigo para revisão
- **Gestão:** Relatórios mensais (PDF pela impressão), Agenda (com os lembretes), Implantações (kanban), Treinamentos, Acesso e perfis, Métricas (Grafana/Prometheus)
- Tema laranja com efeito de vidro e as logos em `public/brand/`

> SLA é calculado no front (`src/features/chamados/lib/sla.js`): alta 8h, média 24h, baixa 72h.
> Recursos que dependem de dados que a API ainda não tem (técnico responsável, anexos, contatos e ambiente do cliente, editar perfil) aparecem com o aviso **"requer API"** e não gravam nada.

## Como executar

```bash
npm install
cp .env.example .env     # no Windows: copy .env.example .env
npm run dev
```

Acesse o endereço mostrado no terminal (normalmente http://localhost:5173).

### Modo simulado (sem backend)

Com `VITE_USE_MOCK=true` (padrão do `.env.example`), os dados ficam no navegador (`localStorage`).

| Perfil | E-mail | Senha |
|---|---|---|
| Cliente | cliente@chamatech.com | 123456 |
| Atendente | atendente@chamatech.com | 123456 |

### Com a API real

No `.env`, altere para:

```
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:8000
```

Reinicie o `npm run dev` (o Vite só lê o `.env` ao iniciar). O backend precisa liberar **CORS** para a origem do frontend.
O contrato das rotas está em `docs/api-contrato.md`.

## Estrutura

Stack: React 19 + Vite, Tailwind CSS v4, componentes no padrão **shadcn/ui** (Radix), Recharts, TanStack Table, lucide-react e sonner.

```
src/
├── main.jsx                  # ponto de entrada (Router + AuthProvider + tema)
├── App.jsx                   # rotas (as mesmas de antes + novas) e proteção por perfil
├── index.css                 # Tailwind + paleta (claro/escuro) em variáveis CSS
├── config.js                 # modo mock e URL da API
├── lib/                      # utilitários (cn, iniciais, tema)
├── components/
│   ├── ui/                   # componentes base shadcn/ui (button, card, table, select…)
│   └── layout/               # AppShell, Sidebar, Header, Breadcrumbs, BuscaGlobal, RequerApi
├── features/
│   ├── auth/                 # context (sessão), components (AuthLayout), pages (Login, Cadastro)
│   ├── dashboard/            # components (KPIs, gráficos), hooks (useMetricas), pages
│   ├── chamados/             # api, components (tabela, kanban, timeline), hooks, lib (sla), pages
│   ├── clientes/             # hooks (useClientes), pages (lista e ficha)
│   ├── notificacoes/         # hooks e menu de notificações
│   ├── base-conhecimento/    # api (faq) e página
│   ├── perfil/               # página de perfil
│   ├── chama-ai/             # assistente: api, provider (conversa + lembretes), widget, página
│   ├── relatorios/ agenda/ implantacoes/ treinamentos/ acesso/ metricas/
└── services/                 # camada de dados (inalterada): index.js, api.js, mock.js
```

Para adicionar um componente do shadcn/ui: `npx shadcn@latest add <nome>` (configurado em `components.json`, sem TypeScript).

## Docker

```bash
docker build -t chamatech-frontend --build-arg VITE_API_URL=http://localhost:8000 .
docker run -p 8080:80 chamatech-frontend
```

O `Dockerfile` usa **build em duas etapas**: o Node compila o React e o Nginx serve apenas os arquivos estáticos.
O `nginx.conf` redireciona rotas desconhecidas para o `index.html`, necessário para o React Router.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run preview` | Visualiza a versão de produção |
| `npm run lint` | Verifica o código com o ESLint |
