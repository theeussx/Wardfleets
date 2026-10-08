# 🚗 Uber99 Fleet — Gestão de Frotas

Plataforma de gestão de frotas com painel web, API REST, banco SQLite ou MySQL e bot de WhatsApp (Baileys). O repositório é organizado como um monorepo npm: backend, frontend e bot são workspaces independentes, instalados e executados a partir da raiz.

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
- Acesso inicial de demonstração: `admin` / `admin123`

> **Produção:** altere as credenciais padrão, configure `JWT_SECRET` e `BOT_API_SECRET` e use segredos fortes. Nunca versione arquivos `.env` ou credenciais do WhatsApp.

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
│   │   ├── config/          # Banco, autenticação, pagamentos e migrações
│   │   ├── controllers/     # Fluxos HTTP e regras da aplicação
│   │   ├── models/          # Consultas e acesso aos dados
│   │   ├── routes/          # Rotas da API
│   │   ├── services/        # Integrações reutilizáveis (ex.: botClient)
│   │   ├── utils/           # Funções utilitárias
│   │   └── webhooks/        # Webhooks externos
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
└── setup.sql                # Schema relacional inicial
```

As telas do frontend são importadas sob demanda, dividindo o bundle por rota. O frontend usa `/api` por padrão e o Vite encaminha as chamadas para a API, evitando URLs locais fixas no navegador.

## Configuração

Cada serviço tem um arquivo de exemplo versionado. Copie o que for usar para `.env` (os `.env` locais são ignorados pelo Git):

- `backend/.env.example` — banco, autenticação, Mercado Pago e conexão do bot.
- `bot/.env.example` — URL/chave da API, porta de notificações e número de suporte.
- `frontend/.env.example` — URL da API e destino do proxy local.

### Frontend / proxy de desenvolvimento

Em `frontend/.env`, `VITE_API_URL=/api` mantém o cliente HTTP usando o proxy do Vite. `API_PROXY_TARGET` altera o destino do proxy quando a API não estiver em `http://localhost:3001`. `VITE_HOST` e `VITE_PORT` também podem ser definidos para personalizar a interface de desenvolvimento.

### Backend e bot

| Variável                                              | Uso                                                                                 | Padrão                                              |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------- |
| `DB_CLIENT`                                           | Banco (`sqlite` ou `mysql`)                                                         | `sqlite`                                            |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | Conexão MySQL                                                                       | `localhost`, `3306`, `root`, vazio, `uber_fleet_db` |
| `DB_AUTO_MIGRATE`                                     | Aplicar migrações automaticamente no MySQL                                          | `true`                                              |
| `DB_SEED`                                             | Carregar dados de demonstração                                                      | `true` no SQLite; `false` no MySQL                  |
| `DB_SSL`, `DB_SSL_REJECT_UNAUTHORIZED`                | TLS do MySQL                                                                        | `false`, `true`                                     |
| `ADMIN_USER`, `ADMIN_PASSWORD`                        | Credenciais do painel                                                               | `admin`, `admin123`                                 |
| `JWT_SECRET`                                          | Assinatura dos tokens                                                               | Valor de demonstração; substitua em produção        |
| `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`                | Integração Mercado Pago                                                             | não configurado                                     |
| `BOT_API_SECRET`                                      | Chave compartilhada entre backend e bot                                             | valor de demonstração; mantenha igual nos dois      |
| `BOT_URL`                                             | URL do serviço de notificações usado pelo backend                                   | `http://localhost:3002`                             |
| `BOT_REQUEST_TIMEOUT`                                 | Timeout das notificações enviadas pelo backend (ms)                                 | `4000`                                              |
| `BACKEND_URL`                                         | URL da API usada pelo bot                                                           | `http://localhost:3001`                             |
| `OWNER_WHATSAPP`                                      | Número do responsável pela frota, com DDI (o legado `OWNER_NUMBER` também é aceito) | definido pelo operador                              |
| `PORT`, `BOT_PORT`                                    | Portas HTTP da API e do serviço de notificações                                     | `3001`, `3002`                                      |

## Banco de dados

### SQLite (padrão)

Não exige serviço externo. Na primeira inicialização, o backend cria `backend/data/database.sqlite` e inicializa as tabelas do `setup.sql`. No modo demonstração, dados fictícios são incluídos por padrão; use `DB_SEED=false` para desativar.

### MySQL

Configure `backend/.env`:

```env
DB_CLIENT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=sua_senha_mysql
DB_NAME=uber_fleet_db
DB_AUTO_MIGRATE=true
```

Ao iniciar, o backend conecta ao MySQL, prepara o banco quando permitido, cria/atualiza o schema e aplica as migrações pendentes antes de abrir a API. Não é necessário importar `setup.sql` manualmente. Se o provedor não permitir criar o banco, ele precisa existir e o usuário configurado deve poder criar/alterar tabelas e índices.

```bash
npm run db:create
npm run db:migrate
```

Os dois comandos executam o inicializador idempotente. Em MySQL, os dados de exemplo só são inseridos se `DB_SEED=true` for definido explicitamente.

## Qualidade e CI

Os testes usam o runner nativo `node:test`, sem framework adicional. Adicione testes em `backend/test` ou `bot/test` e execute `npm test`. `npm run check` valida lint, formatação, testes e build localmente. O workflow `.github/workflows/ci.yml` executa a mesma verificação em Node 20 e 22 para pushes e pull requests.

## WhatsApp Business API

A integração atual usa Baileys. Se o projeto migrar para uma API oficial ou Evolution API, a comunicação está concentrada nos serviços do bot; os handlers e fluxos podem continuar separados da camada de transporte.
