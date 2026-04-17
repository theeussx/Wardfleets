# 🚗 Sistema de Gestão de Frotas — Uber/99

Ecossistema completo para proprietários de frotas com painel web, bot WhatsApp (Baileys - **gratuito**) e integração Mercado Pago.

---

## 📋 Pré-requisitos

- Node.js 18+
- MySQL 8+
- Git

---

## 🚀 Instalação Rápida

### 1. Clone e instale dependências

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install

# Bot WhatsApp
cd ../whatsapp-bot && npm install
```

### 2. Configure variáveis de ambiente

```bash
# Backend
cp backend/.env.example backend/.env
# Edite backend/.env com suas credenciais

# Bot
cp whatsapp-bot/.env.example whatsapp-bot/.env
```

### 3. Crie o banco de dados

```bash
mysql -u root -p < database_schema.sql
```

### 4. Inicie os serviços

```bash
# Terminal 1 — Backend API
cd backend && npm run dev

# Terminal 2 — Bot WhatsApp
cd whatsapp-bot && npm run dev

# Terminal 3 — Frontend
cd frontend && npm run dev
```

### 5. Conecte o WhatsApp

Ao iniciar o bot, um **QR Code** aparecerá no terminal. Escaneie com o WhatsApp do número da frota.

---

## 🏗️ Arquitetura

```
fleet-system/
├── backend/          # API REST Node.js + Express
│   ├── src/
│   │   ├── routes/       # Endpoints da API
│   │   ├── controllers/  # Lógica de negócio
│   │   ├── models/       # Queries MySQL
│   │   ├── webhooks/     # Webhook Mercado Pago
│   │   └── config/       # DB, MP config
│   └── .env.example
│
├── frontend/         # Dashboard React + Tailwind
│   └── src/
│       ├── pages/        # Dashboard, Veículos, Motoristas...
│       ├── components/   # UI reutilizável
│       └── services/     # Chamadas à API
│
├── whatsapp-bot/     # Bot Baileys (gratuito)
│   └── src/
│       ├── handlers/     # Menu, pagamento, manutenção
│       └── services/     # Integração com backend
│
└── database_schema.sql
```

---

## 🔌 Variáveis de Ambiente (backend/.env)

| Variável | Descrição |
|---|---|
| `DB_HOST` | Host do MySQL |
| `DB_USER` | Usuário MySQL |
| `DB_PASS` | Senha MySQL |
| `DB_NAME` | `uber_fleet_db` |
| `MP_ACCESS_TOKEN` | Token Mercado Pago (produção) |
| `MP_WEBHOOK_SECRET` | Secret para validar webhooks |
| `BOT_API_SECRET` | Chave compartilhada com o bot |
| `PORT` | Porta do servidor (padrão: 3001) |

---

## 💡 Migrar para WhatsApp Business API (futuro)

Quando quiser migrar do Baileys para a **Evolution API** (mais estável para produção), basta trocar o arquivo `whatsapp-bot/src/services/whatsappClient.js` — toda a lógica de handlers continua igual.
