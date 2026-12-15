# 🚗 WardFleets — Gestão de Frotas

Plataforma de gestão de frotas com painel web, API REST, banco SQLite ou MySQL e bot de WhatsApp (Baileys). O repositório é organizado como um monorepo npm: backend, frontend e bot são workspaces independentes, instalados e executados a partir da raiz.

## Apresentação

Capturas do sistema em funcionamento:

<p align="center">
  <a href="./docs/screenshots/dashboard.png">
    <img src="./docs/screenshots/dashboard.png" alt="Dashboard WardFleets com resumo da frota, indicadores financeiros e faturamento mensal" width="100%" />
  </a>
</p>
<p align="center"><strong>Dashboard da operação</strong></p>

<table>
  <tr>
    <td align="center" width="50%">
      <a href="./docs/screenshots/pagamentos.png">
        <img src="./docs/screenshots/pagamentos.png" alt="Tela de pagamentos com histórico e status das transações" width="100%" />
      </a>
      <br /><strong>Pagamentos</strong>
    </td>
    <td align="center" width="50%">
      <a href="./docs/screenshots/manutencoes.png">
        <img src="./docs/screenshots/manutencoes.png" alt="Tela de manutenções com chamados, veículos e custos" width="100%" />
      </a>
      <br /><strong>Manutenções</strong>
    </td>
  </tr>
</table>

## Requisitos

- Node.js 18 ou superior
- npm 9 ou superior
- MySQL 8 ou superior somente se optar por MySQL (SQLite é o padrão)

## Começar

Na raiz do projeto:

```bash
npm ci
cp backend/.env.example backend/.env
cp bot/.env.example bot/.env
cp frontend/.env.example frontend/.env
npm run dev
```

`npm ci` instala, de uma só vez, as dependências dos três workspaces e das ferramentas de desenvolvimento. O `package-lock.json` da raiz mantém as versões reproduzíveis; não instale dependências executando `npm install` dentro de cada pasta.

O comando `npm run dev` inicia API, frontend e bot em paralelo. Os logs são identificados como `API`, `WEB` e `BOT`; o bot mostra um QR Code para parear com o WhatsApp. Para usar apenas um serviço, consulte os comandos abaixo.

- Painel: <http://localhost:5173>
- API: <http://localhost:3001>
- Saúde da API: <http://localhost:3001/health>
  O login é definido exclusivamente pelas variáveis do backend. Não existe credencial padrão segura: defina `ADMIN_USER` e `ADMIN_PASS_HASH` (bcrypt) antes de iniciar.

> **Segurança:** em produção, `JWT_SECRET` e `BOT_API_SECRET` precisam ter pelo menos 32 caracteres, o CORS aceita somente `FRONTEND_URL`, o painel usa cookie `HttpOnly` e o bot possui escopo limitado. Nunca versione arquivos `.env` ou credenciais do WhatsApp.

## Comandos npm

| Comando                                    | O que faz                                                 |
| ------------------------------------------ | --------------------------------------------------------- |
| `npm run dev`                              | Inicia backend, frontend e bot em paralelo                |
| `npm run dev:backend`                      | Inicia apenas a API em modo de desenvolvimento            |
| `npm run dev:frontend`                     | Inicia apenas o painel Vite                               |
| `npm run dev:bot`                          | Inicia apenas o bot WhatsApp                              |
| `npm run build`                            | Gera a build otimizada do frontend em `frontend/dist`     |
| `npm run preview`                          | Serve localmente a build do frontend                      |
| `npm start`                                | Inicia o backend em modo de produção                      |
| `npm run start:bot`                        | Inicia o bot sem Nodemon                                  |
| `npm run db:create` / `npm run db:migrate` | Prepara o banco e aplica as migrações pendentes           |
| `npm test`                                 | Executa os testes automatizados dos workspaces            |
| `npm run lint`                             | Verifica JavaScript e JSX com ESLint                      |
| `npm run lint:fix`                         | Corrige automaticamente problemas de lint corrigíveis     |
| `npm run format` / `npm run format:check`  | Formata os arquivos ou verifica a formatação com Prettier |
| `npm run check`                            | Executa lint, formatação, testes e build em sequência     |

Para adicionar uma dependência ao workspace certo sem mudar de pasta:

```bash
npm install nome-do-pacote --workspace=@uber99/backend
npm install nome-do-pacote --workspace=@uber99/frontend
npm install -D nome-da-ferramenta --workspace=@uber99/bot
```

O workspace de destino e suas dependências ficam declarados no `package.json` correspondente; o lockfile único é atualizado na raiz.

## Estrutura

```text
uber99/
├── backend/                 # API Express e acesso a SQLite/MySQL
│   ├── src/
│   │   ├── config/          # Banco, autenticação e pagamentos
│   │   ├── controllers/     # Fluxos HTTP e regras da aplicação
│   │   ├── infrastructure/  # Camada de dados Drizzle (schema e scripts db:*)
│   │   ├── models/          # Consultas e acesso aos dados
│   │   ├── routes/          # Rotas da API
│   │   ├── services/        # Integrações reutilizáveis (ex.: botClient)
│   │   ├── utils/           # Funções utilitárias
│   │   └── webhooks/        # Webhooks externos
│   ├── scripts/             # Ferramentas db:lint, db:verify, db:clear, db:introspect
│   ├── drizzle/             # Migrações SQL geradas pelo drizzle-kit (versionadas)
│   ├── drizzle.config.ts    # Configuração do Drizzle Kit (MySQL)
│   └── test/                # Testes do backend (node:test)
├── frontend/                # React, React Router, Tailwind e Vite
│   └── src/
│       ├── components/      # Componentes reutilizáveis
│       ├── pages/           # Telas carregadas sob demanda
│       └── services/        # Cliente HTTP da API
├── bot/                     # Bot WhatsApp Baileys
│   ├── src/handlers/        # Menus e processamento de mensagens
│   ├── src/services/        # Sessão WhatsApp e integração com a API
│   ├── src/utils/           # Normalização de JIDs e mensagens
│   └── test/                # Testes do bot (node:test)
├── .github/workflows/       # Verificações automáticas de CI
├── package.json             # Workspaces, comandos e ferramentas comuns
├── package-lock.json        # Lockfile único do monorepo
└── setup.sql                # Schema de referência (SQLite opcional; MySQL via Drizzle)
```

As telas do frontend são importadas sob demanda, dividindo o bundle por rota. O frontend usa `/api` por padrão e o Vite encaminha as chamadas para a API, evitando URLs locais fixas no navegador.

## Configuração

Cada serviço tem um arquivo de exemplo versionado. Copie o que for usar para `.env` (os `.env` locais são ignorados pelo Git):

- `.env.example` — configuração consolidada do monorepo.
- `backend/.env.example` — banco, autenticação, Mercado Pago e conexão do bot.
- `bot/.env.example` — URL/chave da API, porta de notificações e número de suporte.
- `frontend/.env.example` — URL da API e destino do proxy local.

### Frontend / proxy de desenvolvimento

Em `frontend/.env`, `VITE_API_URL=/api` mantém o cliente HTTP usando o proxy do Vite. `API_PROXY_TARGET` altera o destino do proxy quando a API não estiver em `http://localhost:3001`. `VITE_HOST` e `VITE_PORT` também podem ser definidos para personalizar a interface de desenvolvimento.

### Backend e bot

| Variável                                              | Uso                                                                                 | Padrão                                              |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------- |
| `DB_CLIENT`                                           | Banco (`mysql` é o principal; `sqlite` é opcional)                                  | `mysql`                                             |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | Conexão MySQL                                                                       | `localhost`, `3306`, `root`, vazio, `uber_fleet_db` |
| `DB_AUTO_MIGRATE`                                     | Aplicar migrações automaticamente no MySQL                                          | `true`                                              |
| `DB_SEED`                                             | Carregar dados de demonstração                                                      | `true` no SQLite; `false` no MySQL                  |
| `DB_SSL`, `DB_SSL_REJECT_UNAUTHORIZED`                | TLS do MySQL                                                                        | `false`, `true`                                     |
| `ADMIN_USER`, `ADMIN_PASSWORD`, `ADMIN_PASS_HASH`     | Credenciais do painel; prefira `ADMIN_PASS_HASH`                                    | não configurado                                     |
| `JWT_SECRET`                                          | Assinatura dos tokens; mínimo de 32 caracteres em produção                          | obrigatório em produção                             |
| `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`                | Integração Mercado Pago                                                             | não configurado                                     |
| `BOT_API_SECRET`                                      | Chave compartilhada com escopo limitado entre backend e bot                         | obrigatório em produção                             |
| `BOT_URL`                                             | URL do serviço de notificações usado pelo backend                                   | `http://localhost:3002`                             |
| `BOT_REQUEST_TIMEOUT`                                 | Timeout das notificações enviadas pelo backend (ms)                                 | `4000`                                              |
| `BACKEND_URL`                                         | URL da API usada pelo bot                                                           | `http://localhost:3001`                             |
| `OWNER_WHATSAPP`                                      | Número do responsável pela frota, com DDI (o legado `OWNER_NUMBER` também é aceito) | definido pelo operador                              |
| `PORT`, `BOT_PORT`                                    | Portas HTTP da API e do serviço de notificações                                     | `3001`, `3002`                                      |

## Banco de dados

O sistema usa **Drizzle ORM** para gerenciar o schema. O banco principal é o
**MySQL**; o **SQLite** continua disponível como modo opcional (`DB_CLIENT=sqlite`)
para rodar localmente sem serviços externos.

### Comandos

Todos os comandos rodam na raiz do monorepo e são encaminhados ao workspace do
backend:

| Comando         | O que faz                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------- |
| `db:generate`   | Gera uma migração SQL a partir do schema (`drizzle-kit generate`)                           |
| `db:migrate`    | Garante o banco e aplica as migrações pendentes                                             |
| `db:bootstrap`  | Prepara um banco do zero: cria, migra e (opcionalmente) popula — flags `--seed`/`--no-seed` |
| `db:create`     | Atalho de `db:bootstrap` (compatibilidade)                                                  |
| `db:seed`       | Popula os dados de demonstração (idempotente)                                               |
| `db:introspect` | Exporta o schema real do banco para `backend/schema-snapshot.json`                          |
| `db:lint`       | Confere consistência: migrações × journal × `setup.sql` × schema.ts × banco ao vivo         |
| `db:verify`     | Saúde do banco: conexão, migrações aplicadas, tabelas/colunas e contagem de linhas          |
| `db:clear`      | Remove TODAS as tabelas (requer `-- --yes`)                                                 |
| `db:studio`     | Abre o Drizzle Studio para navegar o MySQL                                                  |

O schema de referência vive em `backend/src/infrastructure/database/schema.ts`;
as migrações geradas ficam em `backend/drizzle/` e são versionadas.

### MySQL (principal)

Configure `backend/.env` (o padrão já é `DB_CLIENT=mysql`):

```env
DB_CLIENT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=sua_senha_mysql
DB_NAME=uber_fleet_db
DB_AUTO_MIGRATE=true
```

Preparação do banco:

```bash
npm run db:bootstrap   # cria o banco, aplica as migrações e opcionalmente popula
npm run db:verify      # confirma que está tudo aplicado
```

Ao iniciar, o backend conecta ao MySQL, prepara o banco quando permitido e
aplica as migrações Drizzle pendentes antes de abrir a API (`DB_AUTO_MIGRATE=true`).
Se o provedor não permitir criar o banco, ele precisa existir e o usuário
configurado deve poder criar/alterar tabelas e índices. Em MySQL, os dados de
demonstração só são inseridos se `DB_SEED=true` ou `npm run db:seed` for
executado explicitamente.

### SQLite (opcional)

Defina `DB_CLIENT=sqlite` no `backend/.env` (ou no ambiente). Não exige
serviço externo: na primeira inicialização o backend cria
`backend/data/database.sqlite` e inicializa as tabelas do `setup.sql`
(adaptado automaticamente para o dialeto SQLite). O seed de demonstração é
incluído por padrão; use `DB_SEED=false` para desativá-lo.

Os comandos `db:migrate`, `db:bootstrap`, `db:seed`, `db:lint`, `db:verify`,
`db:introspect` e `db:clear` também funcionam nesse modo. `db:generate` e
`db:studio` são exclusivos do MySQL (o SQLite referencia o `setup.sql`, que o
`db:lint` mantém em sincronia com o `schema.ts`).

## Qualidade e CI

Os testes usam o runner nativo `node:test`, sem framework adicional. Adicione testes em `backend/test` ou `bot/test` e execute `npm test`. `npm run check` valida lint, formatação, typecheck do TypeScript, testes e build localmente. O workflow `.github/workflows/ci.yml` executa a mesma verificação em Node 20 e 22 para pushes e pull requests.

## WhatsApp Business API

A integração atual usa Baileys. Se o projeto migrar para uma API oficial ou Evolution API, a comunicação está concentrada nos serviços do bot; os handlers e fluxos podem continuar separados da camada de transporte.
