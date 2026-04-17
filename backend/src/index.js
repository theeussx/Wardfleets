require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const veiculosRoutes = require('./routes/veiculos');
const motoristasRoutes = require('./routes/motoristas');
const locacoesRoutes = require('./routes/locacoes');
const pagamentosRoutes = require('./routes/pagamentos');
const manutencoesRoutes = require('./routes/manutencoes');
const dashboardRoutes = require('./routes/dashboard');
const webhookRoutes = require('./routes/webhook');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Segurança ────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting global
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 200,
  message: { error: 'Muitas requisições. Tente novamente em 15 minutos.' },
});
app.use('/api', limiter);

// ── Webhook Mercado Pago (raw body necessário para validação) ─
app.use('/webhook', express.raw({ type: 'application/json' }), webhookRoutes);

// ── Body parsing ─────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Rotas da API ─────────────────────────────────────────────
app.use('/api/veiculos',    veiculosRoutes);
app.use('/api/motoristas',  motoristasRoutes);
app.use('/api/locacoes',    locacoesRoutes);
app.use('/api/pagamentos',  pagamentosRoutes);
app.use('/api/manutencoes', manutencoesRoutes);
app.use('/api/dashboard',   dashboardRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Error handler global ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Erro não tratado:', err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📡 Ambiente: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
