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
- **Sem necessidade de instalar ou rodar MySQL**: Por padrão, se não houver um servidor MySQL ativo ou configurado, o backend inicializa um banco SQLite em arquivo (`backend/data/database.sqlite`).
- **Tabelas criadas e populadas automaticamente**: Ao iniciar pela primeira vez, o sistema cria a estrutura de tabelas a partir de `setup.sql` e insere **dados iniciais realistas** (6 veículos, 5 motoristas, locações, histórico financeiro dos últimos meses e chamados de manutenção).
- **Acesso padrão ao Painel**:
  - **Usuário:** `admin`
  - **Senha:** `admin123`

---

## 🚀 Instalação Rápida

### 1. Instale as dependências de todo o projeto

Na raiz do repositório, execute:

```bash
npm run postinstall
# ou instale manualmente:
# cd backend && npm install
# cd ../frontend && npm install
# cd ../bot && npm install
```

### 2. Configure variáveis de ambiente (Opcional no modo SQLite)

```bash
# Backend
cp backend/.env.example backend/.env

# Bot
cp bot/.env.example bot/.env
```

### 3. Inicie os serviços

```bash
# Terminal 1 — Backend API (Porta 3001)
npm run dev:backend

# Terminal 2 — Frontend Painel Web (Porta 5173)
npm run dev:frontend

# Terminal 3 — Bot WhatsApp (Porta 3002)
npm run dev:bot
```

### 4. Acesse o Painel e o Bot

- Abra no navegador: `http://localhost:5173`
- Faça login com as credenciais padrão (`admin` / `admin123`).
- Ao iniciar o bot WhatsApp, um **QR Code** aparecerá no terminal. Escaneie com o WhatsApp da frota para ativar as notificações e auto-atendimento.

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
│   │   └── config/       # DB (Universal SQLite/MySQL), Auth e Mercado Pago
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
| `DB_USER` | Usuário MySQL | `root` |
| `DB_PASS` | Senha MySQL | `-` |
| `DB_NAME` | Nome do banco MySQL | `uber_fleet_db` |
| `ADMIN_USER` | Usuário de acesso ao painel admin | `admin` |
| `ADMIN_PASSWORD` | Senha de acesso ao painel admin | `admin123` |
| `MP_ACCESS_TOKEN` | Token Mercado Pago (produção/sandbox) | `-` |
| `MP_WEBHOOK_SECRET` | Secret para validar webhooks Mercado Pago | `-` |
| `BOT_API_SECRET` | Chave compartilhada com o bot | `secret-bot-uber99` |
| `PORT` | Porta do servidor API | `3001` |

---

## 💡 Migrar para WhatsApp Business API (futuro)

Quando quiser migrar do Baileys para a **Evolution API** (mais estável para produção), basta trocar o arquivo `bot/src/services/whatsappClient.js` — toda a lógica de handlers continua igual.
