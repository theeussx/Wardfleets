require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/auth');
const veiculosRoutes = require('./routes/veiculos');
const motoristasRoutes = require('./routes/motoristas');
const locacoesRoutes = require('./routes/locacoes');
const pagamentosRoutes = require('./routes/pagamentos');
const manutencoesRoutes = require('./routes/manutencoes');
const dashboardRoutes = require('./routes/dashboard');
const webhookRoutes = require('./routes/webhook');
const authMiddleware = require('./config/auth');
const db = require('./config/database');
const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT || 3001);
const allowedOrigins = new Set(
  (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean),
);
app.use(
  helmet({ contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false }),
);
app.use(
  cors({
    origin: (origin, callback) =>
      !origin || allowedOrigins.has(origin)
        ? callback(null, true)
        : callback(new Error('Origem não permitida.')),
    credentials: true,
  }),
);
app.use(
  '/api',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false }),
);
app.use(
  '/api/auth/login',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false }),
);
app.use('/webhook', express.raw({ type: 'application/json', limit: '100kb' }), webhookRoutes);
app.use(express.json({ limit: '100kb', strict: true }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));
app.use('/api/auth', authRoutes);
app.use('/api', authMiddleware);
app.use('/api/veiculos', veiculosRoutes);
app.use('/api/motoristas', motoristasRoutes);
app.use('/api/locacoes', locacoesRoutes);
app.use('/api/pagamentos', pagamentosRoutes);
app.use('/api/manutencoes', manutencoesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err.message);
  res
    .status(err.message === 'Origem não permitida.' ? 403 : 500)
    .json({ error: 'Erro interno do servidor.' });
});
async function startServer() {
  await db.initialize();
  return app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    try {
      require('./scheduler');
    } catch (error) {
      console.warn('Scheduler indisponível:', error.message);
    }
  });
}
if (require.main === module)
  startServer().catch((error) => {
    console.error('Falha ao preparar banco:', error.message);
    process.exit(1);
  });
app.startServer = startServer;
module.exports = app;
