# 🚗 Sistema de Gestão de Frotas — Uber/99

Ecossistema completo para proprietários de frotas com painel web, bot WhatsApp (Baileys - **gratuito**) e integração Mercado Pago.

---

## 📋 Pré-requisitos

- Node.js 18+
- MySQL 8+ *(Opcional - por padrão o sistema roda em modo embutido **SQLite Zero-Config**)*
- Git

---

## ⚡ Modo Zero-Config & Demonstração (SQLite)

O sistema agora possui um motor universal e autoconfigurável de banco de dados (`SQLite / MySQL`):
- **Sem necessidade de instalar ou rodar MySQL**: com `DB_CLIENT=sqlite` (padrão), o backend inicializa um banco SQLite em arquivo (`backend/data/database.sqlite`).
- **Tabelas criadas e populadas automaticamente**: ao iniciar pela primeira vez, o sistema cria a estrutura de tabelas a partir de `setup.sql` e insere **dados iniciais realistas** (6 veículos, 5 motoristas, locações, histórico financeiro dos últimos meses e chamados de manutenção).
- **MySQL autoconfigurável**: com `DB_CLIENT=mysql`, o backend cria o banco configurado, cria as tabelas e executa automaticamente todas as migrações pendentes antes de liberar a API.
- **Acesso padrão ao Painel**:
  - **Usuário:** `admin`
  - **Senha:** `admin123`

---

## 🚀 Instalação Rápida

### 1. Instale as dependências de todo o projeto

Na raiz do repositório, execute:

```bash
npm install
```

Esse comando instala a dependência da raiz e, via `postinstall`, também instala as dependências do backend, frontend e bot.

### 2. Configure variáveis de ambiente (Opcional no modo SQLite)

```bash
# Backend
cp backend/.env.example backend/.env

# Bot
cp bot/.env.example bot/.env
```

### 3. Inicie todos os serviços

Na raiz do projeto, um único comando inicia backend, frontend e bot em paralelo:

```bash
npm run dev
```

Os logs são identificados por serviço (`BACKEND`, `FRONTEND` e `BOT`). Para iniciar um serviço isoladamente, continuam disponíveis os comandos:

```bash
npm run dev:backend
npm run dev:frontend
npm run dev:bot
```

### 4. Acesse o Painel e o Bot

- Abra no navegador: `http://localhost:5173`
- Faça login com as credenciais padrão (`admin` / `admin123`).
- Ao iniciar o bot WhatsApp, um **QR Code** aparecerá no terminal. Escaneie com o WhatsApp da frota para ativar as notificações e auto-atendimento.

---

## 🐬 MySQL com criação e atualização automáticas

Edite `backend/.env` e configure:

```env
DB_CLIENT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=sua_senha_mysql
DB_NAME=uber_fleet_db
DB_AUTO_MIGRATE=true
```

Depois, basta iniciar normalmente:

```bash
npm run dev
```

Antes de abrir a API, o backend executa automaticamente estas etapas:

1. conecta ao servidor MySQL;
2. cria o banco definido em `DB_NAME`, caso ainda não exista;
3. cria as tabelas `motoristas`, `veiculos`, `locacoes`, `pagamentos` e `manutencoes`;
4. registra e executa apenas as atualizações ainda não aplicadas na tabela `schema_migrations`;
5. cria os índices usados pelas consultas do sistema;
6. só então inicia o servidor HTTP e o agendador.

Não é necessário importar `setup.sql` manualmente. Em provedores que já entregam um banco criado e não permitem `CREATE DATABASE`, o sistema usa o banco existente e continua aplicando as migrações. O usuário do MySQL precisa ter permissões para criar/alterar tabelas e índices dentro desse banco.

Para preparar ou atualizar somente o banco, sem iniciar os serviços:

```bash
npm run db:create
npm run db:migrate
```

`db:create` aplica o schema definido em `setup.sql` e as demais migrações pendentes; `db:migrate` executa o mesmo fluxo.

Por segurança, dados fictícios não são inseridos automaticamente no MySQL. Para popular um banco MySQL vazio com os dados de demonstração, defina `DB_SEED=true` temporariamente.

---

## 🏗️ Arquitetura

```
uber99/
├── backend/          # API REST Node.js + Express
│   ├── data/             # Banco de dados SQLite persistido autom. (database.sqlite)
│   ├── src/
│   │   ├── routes/       # Endpoints da API
│   │   ├── controllers/  # Lógica de negócio
│   │   ├── models/       # Queries SQL universais (SQLite/MySQL)
│   │   ├── webhooks/     # Webhook Mercado Pago
│   │   └── config/       # DB universal, migrações, Auth e Mercado Pago
│   │       └── migrations/ # Atualizações MySQL executadas automaticamente
│   └── .env.example
│
├── frontend/         # Dashboard React + Tailwind + Vite
│   └── src/
│       ├── pages/        # Dashboard, Veículos, Motoristas, Locações, Pagamentos...
│       ├── components/   # UI reutilizável e responsiva
│       └── services/     # Chamadas à API proxied por Vite (/api)
│
├── bot/              # Bot Baileys para WhatsApp
│   └── src/
│       ├── handlers/     # Menu, pagamento, manutenção
│       └── services/     # Integração com API backend
│
└── setup.sql         # Definição do schema relacional do sistema
```

---

## 🔌 Variáveis de Ambiente (backend/.env)

| Variável | Descrição | Default |
|---|---|---|
| `DB_CLIENT` | Tipo de banco de dados (`sqlite` ou `mysql`) | `sqlite` |
| `DB_HOST` | Host do MySQL | `localhost` |
| `DB_PORT` | Porta do MySQL | `3306` |
| `DB_USER` | Usuário MySQL | `root` |
| `DB_PASS` | Senha MySQL | `-` |
| `DB_NAME` | Nome do banco MySQL | `uber_fleet_db` |
| `DB_AUTO_MIGRATE` | Cria e atualiza automaticamente a estrutura MySQL | `true` |
| `DB_SEED` | Insere dados de demonstração (`true`/`false`) | `true` no SQLite; `false` no MySQL |
| `DB_SSL` | Habilita TLS na conexão MySQL | `false` |
| `DB_SSL_REJECT_UNAUTHORIZED` | Valida o certificado TLS do MySQL | `true` |
| `ADMIN_USER` | Usuário de acesso ao painel admin | `admin` |
| `ADMIN_PASSWORD` | Senha de acesso ao painel admin | `admin123` |
| `MP_ACCESS_TOKEN` | Token Mercado Pago (produção/sandbox) | `-` |
| `MP_WEBHOOK_SECRET` | Secret para validar webhooks Mercado Pago | `-` |
| `BOT_API_SECRET` | Chave compartilhada com o bot (`x-api-secret`). **Deve ser a mesma** em `backend/.env` e `bot/.env` | `secret-bot-uber99` |
| `PORT` | Porta do servidor API | `3001` |

---

## 💡 Migrar para WhatsApp Business API (futuro)

Quando quiser migrar do Baileys para a **Evolution API** (mais estável para produção), basta trocar o arquivo `bot/src/services/whatsappClient.js` — toda a lógica de handlers continua igual.