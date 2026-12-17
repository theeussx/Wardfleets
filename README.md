<p align="center">
  <img src="./frontend/public/brand/wardfleets-logo-dark.png" alt="WardFleets" width="360" />
</p>
<h1 align="center">Gestão de frotas</h1>
<p align="center">Painel web, API REST e bot de WhatsApp em um único monorepo.</p>

## Apresentação

Capturas do sistema com dados fictícios de demonstração. Clique em uma imagem para vê-la em tamanho completo.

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
- MySQL 8 ou superior (padrão); SQLite está disponível como alternativa local

## Começar

Na raiz do projeto, instale as dependências e crie os arquivos de ambiente:

```powershell
npm ci
Copy-Item backend\.env.example backend\.env
Copy-Item bot\.env.example bot\.env
Copy-Item frontend\.env.example frontend\.env
```

No macOS/Linux, use `cp` no lugar de `Copy-Item`:

```bash
cp backend/.env.example backend/.env
cp bot/.env.example bot/.env
cp frontend/.env.example frontend/.env
```

Configure `backend/.env` antes de iniciar. Informe a senha do MySQL em `DB_PASS`, defina `JWT_SECRET` e `REFRESH_SECRET` com valores aleatórios distintos e configure `ADMIN_USER` e `ADMIN_PASS_HASH`. Gere um hash bcrypt para a senha do painel com:

```powershell
node -e "console.log(require('bcryptjs').hashSync('SUA_SENHA', 12))"
```

`BOT_API_SECRET` também deve ser um segredo aleatório e precisa ter o mesmo valor em `backend/.env` e `bot/.env`. Gere segredos com:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

Use saídas diferentes para `JWT_SECRET`, `REFRESH_SECRET` e `BOT_API_SECRET`. Não use os valores de exemplo em produção.

Prepare o banco e, opcionalmente, insira registros fictícios para demonstração:

```powershell
npm run db:bootstrap
npm run db:seed       # opcional: frota, motoristas, locações, pagamentos e manutenções de exemplo
npm run db:verify
```

Depois, inicie os serviços:

```powershell
npm run dev
```

`npm ci` instala as dependências dos três workspaces. O `package-lock.json` da raiz mantém as versões reproduzíveis; execute a instalação a partir da raiz do monorepo.

O comando `npm run dev` inicia API, frontend e bot em paralelo. Os logs são identificados como `API`, `WEB` e `BOT`; o bot mostra um QR Code para parear com o WhatsApp. Para usar apenas um serviço, consulte os comandos abaixo.

- Painel: <http://localhost:5173>
- API: <http://localhost:3001>
- Saúde da API: <http://localhost:3001/health>

Não há senha padrão do painel: o login é definido por `ADMIN_USER` e `ADMIN_PASS_HASH` em `backend/.env`.

> **Segurança:** mantenha os arquivos `.env`, a sessão do WhatsApp e segredos fora do Git. Em produção, use valores únicos para os segredos e configure `ADMIN_PASS_HASH`; não use senhas em texto puro.

## Funcionalidades

- **Dashboard:** resumo da frota, disponibilidade, alertas, faturamento mensal, custos de manutenção e ranking de motoristas.
- **Veículos:** cadastro, busca, edição e controle de disponibilidade, locação e manutenção.
- **Motoristas:** cadastro, busca e histórico de pagamentos.
- **Locações:** criação por plano semanal ou mensal, acompanhamento de vencimentos, inadimplência e encerramento.
- **Pagamentos:** histórico e filtros, resumo financeiro, geração de links do Mercado Pago e aprovação em modo de demonstração.
- **Manutenções:** abertura de chamados, atualização de status e acompanhamento de custos.
- **Bot de WhatsApp:** consulta da situação da locação, geração de link de pagamento, relato de problemas e encaminhamento ao suporte. Envia lembretes de vencimento e notificações de pagamentos/manutenções.
- **Acesso e sessão:** autenticação do painel com access token e refresh token, proteção das rotas da API e logout.

## Comandos npm

| Comando                                                            | O que faz                                           |
| ------------------------------------------------------------------ | --------------------------------------------------- |
| `npm run dev`                                                      | Inicia API, frontend e bot em paralelo              |
| `npm run dev:backend` / `npm run dev:frontend` / `npm run dev:bot` | Inicia um serviço em modo de desenvolvimento        |
| `npm run build` / `npm run preview`                                | Gera e serve a build de produção do frontend        |
| `npm start` / `npm run start:bot`                                  | Inicia backend ou bot sem Nodemon                   |
| `npm run db:bootstrap`                                             | Cria/prepara o banco e aplica migrações             |
| `npm run db:seed` / `npm run db:verify`                            | Insere dados de demonstração e verifica o banco     |
| `npm run db:generate` / `npm run db:migrate`                       | Gera migrações Drizzle e aplica as pendentes        |
| `npm run db:lint` / `npm run db:introspect`                        | Verifica consistência ou exporta o schema do banco  |
| `npm run db:clear` / `npm run db:studio`                           | Limpa tabelas (destrutivo) ou abre o Drizzle Studio |
| `npm test`                                                         | Executa testes automatizados dos workspaces         |
| `npm run lint` / `npm run format:check`                            | Verifica lint e formatação                          |
| `npm run check`                                                    | Executa lint, formatação, typecheck, testes e build |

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
├── backend/
│   ├── src/
│   │   ├── config/                 # Ambiente, autenticação, banco e seed
│   │   ├── controllers/            # Dashboard, pagamentos e manutenções
│   │   ├── infrastructure/database/# Schema, migrações e acesso Drizzle/SQLite
│   │   ├── models/                 # Consultas de veículos, motoristas e locações
│   │   ├── routes/                 # Endpoints REST
│   │   ├── services/               # Integrações, como notificações ao bot
│   │   ├── webhooks/               # Webhooks do Mercado Pago
│   │   └── scheduler.js            # Lembretes de vencimento
│   ├── drizzle/                    # Migrações MySQL versionadas
│   ├── scripts/                    # Utilitários db:verify, db:lint, db:clear etc.
│   └── test/                       # Testes do backend (node:test)
├── frontend/
│   ├── public/brand/               # Logos e marca do WardFleets
│   └── src/
│       ├── components/ui/          # Componentes reutilizáveis
│       ├── pages/                  # Login, dashboard e módulos da frota
│       ├── services/api.js         # Cliente HTTP e sessão
│       └── index.css               # Tokens e padrões do sistema visual
├── bot/
│   ├── src/handlers/               # Fluxos e menu do WhatsApp
│   ├── src/services/               # API, sessão e cliente Baileys
│   ├── src/utils/                  # Mensagens, telefones e JIDs
│   └── test/                       # Testes do bot (node:test)
├── docs/screenshots/               # Capturas usadas nesta apresentação
├── .github/workflows/              # CI
├── package.json                    # Workspaces e comandos do monorepo
└── setup.sql                       # Schema de referência do SQLite
```

O frontend usa React, React Router e Vite. As páginas são carregadas sob demanda; `/api` é encaminhado pelo proxy do Vite para o backend. A API Express centraliza autenticação e regras de negócio, enquanto MySQL usa Drizzle e SQLite permanece como opção local.

Consulte as [decisões de arquitetura e design do frontend](./docs/frontend-wardfleets.md).

## Configuração

Cada serviço tem um arquivo de exemplo versionado. Copie o que for usar para `.env` (os `.env` locais são ignorados pelo Git):

- `backend/.env.example` — banco, autenticação, Mercado Pago e conexão do bot.
- `bot/.env.example` — URL/chave da API, porta de notificações e número de suporte.
- `frontend/.env.example` — URL da API e destino do proxy local.

### Frontend / proxy de desenvolvimento

Em `frontend/.env`, `VITE_API_URL=/api` mantém o cliente HTTP usando o proxy do Vite. `API_PROXY_TARGET` altera o destino do proxy quando a API não estiver em `http://localhost:3001`. `VITE_HOST` e `VITE_PORT` também podem ser definidos para personalizar a interface de desenvolvimento.

### Backend e bot

| Variável                                              | Uso                                                                  |
| ----------------------------------------------------- | -------------------------------------------------------------------- |
| `DB_CLIENT`                                           | Banco principal (`mysql`) ou modo local (`sqlite`)                   |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | Conexão MySQL                                                        |
| `DB_AUTO_MIGRATE`                                     | Aplica migrações MySQL na inicialização; padrão `true`               |
| `DB_SEED`                                             | Seed automático: padrão desligado em MySQL e ligado em SQLite        |
| `DB_SSL`, `DB_SSL_REJECT_UNAUTHORIZED`                | TLS para conexões MySQL                                              |
| `JWT_SECRET`, `REFRESH_SECRET`                        | Segredos distintos para tokens; obrigatórios                         |
| `ADMIN_USER`, `ADMIN_PASS_HASH`                       | Usuário e hash bcrypt da senha do painel; hash obrigatório           |
| `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`                | Credenciais de integração com Mercado Pago                           |
| `BOT_API_SECRET`                                      | Segredo compartilhado entre backend e bot                            |
| `BOT_URL`, `BACKEND_URL`, `BOT_REQUEST_TIMEOUT`       | Comunicação entre backend e bot                                      |
| `PORT`, `BOT_PORT`                                    | Portas HTTP da API e do serviço de notificações                      |
| `OWNER_WHATSAPP`                                      | Número de suporte com DDI; `OWNER_NUMBER` é aceito como alias legado |

## Banco de dados

O **MySQL** é o banco padrão e usa Drizzle ORM com migrações versionadas. O
**SQLite** é uma alternativa local (`DB_CLIENT=sqlite`) que não exige um
servidor externo e usa `setup.sql` como schema de referência.

### Comandos

Todos os comandos rodam na raiz do monorepo e são encaminhados ao workspace do
backend:

| Comando                     | O que faz                                                                       |
| --------------------------- | ------------------------------------------------------------------------------- |
| `db:bootstrap`              | Cria/prepara o banco e aplica migrações; pode receber `--seed` ou `--no-seed`   |
| `db:create`                 | Alias de compatibilidade para `db:bootstrap`                                    |
| `db:migrate`                | Garante o banco e aplica migrações pendentes                                    |
| `db:seed`                   | Insere registros fictícios; no MySQL é explícito e pula se já houver motoristas |
| `db:verify`                 | Confere conexão, migrações, tabelas, colunas e contagens                        |
| `db:generate`               | Gera migrações Drizzle a partir do schema                                       |
| `db:lint` / `db:introspect` | Verifica consistência ou exporta o schema real                                  |
| `db:clear`                  | Remove tabelas; operação destrutiva que exige confirmação                       |
| `db:studio`                 | Abre o Drizzle Studio para MySQL                                                |

O schema de referência vive em `backend/src/infrastructure/database/schema.ts`;
as migrações geradas ficam em `backend/drizzle/` e são versionadas.

### MySQL (principal)

Configure `backend/.env` (o padrão já é `DB_CLIENT=mysql`) com as credenciais
locais do MySQL. Depois de criar o banco, use:

```powershell
npm run db:bootstrap
npm run db:verify
```

Ao iniciar, o backend conecta ao MySQL, prepara o banco quando permitido e
aplica as migrações Drizzle pendentes antes de abrir a API (`DB_AUTO_MIGRATE=true`).
Se o provedor não permitir criar o banco, ele precisa existir e o usuário
configurado deve poder criar/alterar tabelas e índices. Em MySQL, os dados de
demonstração só são inseridos se `DB_SEED=true` ou `npm run db:seed` for
executado explicitamente. O seed inclui 6 veículos, 5 motoristas, 3 locações,
10 pagamentos e 3 manutenções para demonstração.

### SQLite (opcional)

Defina `DB_CLIENT=sqlite` no `backend/.env`. Não exige
serviço externo: na primeira inicialização o backend cria
`backend/data/database.sqlite` e inicializa as tabelas do `setup.sql`
(adaptado automaticamente para o dialeto SQLite). O seed de demonstração é
incluído por padrão; use `DB_SEED=false` para desativá-lo.

Os comandos `db:migrate`, `db:bootstrap`, `db:seed`, `db:lint`, `db:verify`,
`db:introspect` e `db:clear` também funcionam nesse modo. `db:generate` e
`db:studio` são exclusivos do MySQL (o SQLite referencia o `setup.sql`, que o
`db:lint` mantém em sincronia com o `schema.ts`).

## Qualidade e CI

Os testes usam o runner nativo `node:test`. Adicione os testes ao diretório `test/` do workspace correspondente (`backend`, `frontend` ou `bot`) e execute `npm test`. `npm run check` verifica lint, formatação, tipos, testes e build. O workflow `.github/workflows/ci.yml` executa essa verificação em Node 20 e 22 para pushes e pull requests.

## Bot de WhatsApp

O bot usa Baileys e autentica por QR Code. Motoristas cadastrados podem consultar
locações e pagamentos, gerar links de pagamento, abrir chamados de manutenção e
pedir suporte humano. A sessão pareada fica em `bot/auth_info/` e não deve ser
versionada. Backend e bot precisam usar o mesmo `BOT_API_SECRET`.
