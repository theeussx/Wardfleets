require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth');
const veiculosRoutes = require('./routes/veiculos');
const motoristasRoutes = require('./routes/motoristas');
const locacoesRoutes = require('./routes/locacoes');
const pagamentosRoutes = require('./routes/pagamentos');
const manutencoesRoutes = require('./routes/manutencoes');
const dashboardRoutes = require('./routes/dashboard');
const webhookRoutes = require('./routes/webhook');

const { authMiddleware } = require('./config/auth');
const db = require('./config/database');

const app = express();
app.set('trust proxy', 1); // Necessário para rate limiting em proxies (Vercel, Render, E2B)
const PORT = process.env.PORT || 3001;

// ── Segurança ────────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: false, // Desabilita CSP padrão para não quebrar frontend
    crossOriginEmbedderPolicy: false,
  }),
);
app.use(cookieParser());

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // Same-origin / curl
      if (allowedOrigins.includes(origin)) return callback(null, true);
      // Permite previews Vercel/Netlify
      if (
        /\.vercel\.app$/.test(origin) ||
        /\.netlify\.app$/.test(origin) ||
        /\.e2b\.app$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error('Origem não permitida pelo CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Secret'],
  }),
);

// Rate limiting global
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 200,
  message: { error: 'Muitas requisições. Tente novamente em 15 minutos.' },
});

const authLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutos
  max: 5, // 5 tentativas em 5 minutos
  message: { error: 'Muitas tentativas de login. Tente novamente em 5 minutos.' },
  standardHeaders: true, // Retorna informações de limite nas headers
  legacyHeaders: false, // Desabilita X-RateLimit-*-Headers
});

app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter); // Aplica o limiter específico para login

// ── Webhook Mercado Pago (Aberto, mas validado internamente) ─
app.use('/webhook', express.raw({ type: 'application/json' }), webhookRoutes);

// ── Body parsing ─────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Rota de Autenticação (Aberta) ─────────────────────────────
app.use('/api/auth', authRoutes);

// ── Middleware de Autenticação para as demais rotas ───────────
app.use('/api', authMiddleware);

// ── Rotas da API Protegidas ──────────────────────────────────
app.use('/api/veiculos', veiculosRoutes);
app.use('/api/motoristas', motoristasRoutes);
app.use('/api/locacoes', locacoesRoutes);
app.use('/api/pagamentos', pagamentosRoutes);
app.use('/api/manutencoes', manutencoesRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Error handler global ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Erro não tratado:', err);
  // Não envia o detalhe do erro para o cliente em produção
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

async function startServer() {
  // O servidor só aceita requisições depois que o banco, as tabelas e todas as
  // migrações estiverem prontos. Isso evita erros durante a primeira execução.
  await db.initialize();

  return app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📡 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    try {
      require('./scheduler');
      console.log('⏰ Agendador de lembretes inicializado.');
    } catch (error) {
      console.warn('⚠️ Não foi possível iniciar o agendador:', error.message);
    }
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('❌ Falha ao preparar o banco de dados:', error.message);
    process.exit(1);
  });
}

app.startServer = startServer;
module.exports = app;
