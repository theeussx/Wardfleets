require('dotenv').config();
const {
  default: makeWASocket,
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const express = require('express');
const path = require('node:path');
const { handleMessage } = require('./handlers/menuHandler');
const api = require('./services/apiService');
const msg = require('./utils/messages');
const { identificarRemetente } = require('./utils/jid');

const logger = pino({ level: 'silent' });
let sock = null;

async function conectar() {
  const authDirectory = path.join(__dirname, '../auth_info');
  const { state, saveCreds } = await useMultiFileAuthState(authDirectory);
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    logger,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    browser: ['WardizittoFleets Bot', 'Chrome', '1.0.0'],
    generateHighQualityLinkPreview: false,
    syncFullHistory: false,
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      console.clear();
      console.log('\nEscaneie o QR Code com o WhatsApp da frota:\n');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'close') {
      const reason = lastDisconnect?.error?.output?.statusCode;
      if (reason !== DisconnectReason.loggedOut) {
        console.log('Reconectando em 3s...');
        setTimeout(conectar, 3000);
      } else {
        console.log('Desconectado. Delete bot/auth_info e reinicie.');
      }
    }

    if (connection === 'open') {
      console.log('WhatsApp conectado! Numero: ' + sock.user?.id?.split(':')[0]);
      iniciarAgendamentos();
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const m of messages) {
      if (m.key.fromMe) continue;

      const { jid, telefone, ignorar } = identificarRemetente(m, sock);
      if (ignorar) continue;
      if (!telefone) {
        console.log('Mensagem ignorada (sem número resolvível):', jid, m.key);
        continue;
      }
      console.log(`Mensagem de ${telefone} (jid=${jid})`);

      const texto =
        m.message?.conversation ||
        m.message?.extendedTextMessage?.text ||
        m.message?.imageMessage?.caption ||
        m.message?.videoMessage?.caption ||
        '';

      try {
        await sock.readMessages([m.key]);
        await handleMessage(sock, jid, texto || '(midia)', telefone);
      } catch (err) {
        console.error('Erro ao processar mensagem:', err.message);
      }
    }
  });
}

function iniciarServidorNotificacoes() {
  const app = express();
  app.use(express.json());

  app.use((req, res, next) => {
    const secret = process.env.BOT_API_SECRET || 'secret-bot-uber99';
    if (req.headers['x-api-secret'] !== secret) {
      return res.status(401).json({ error: 'Nao autorizado.' });
    }
    next();
  });

  app.post('/notify', async (req, res) => {
    res.json({ ok: true });
    const { tipo, dados } = req.body;
    if (!dados || typeof dados !== 'object' || !sock) return;

    const numWhats = dados.whatsapp ? String(dados.whatsapp).replace(/\D/g, '') : '';
    if (!numWhats) return;
    const jid = numWhats + '@s.whatsapp.net';

    try {
      if (tipo === 'pagamento_aprovado') {
        await sock.sendMessage(jid, { text: msg.pagamentoConfirmado(dados) });
      } else if (tipo === 'manutencao_concluida') {
        await sock.sendMessage(jid, { text: msg.manutencaoConcluida(dados.placa, dados.modelo) });
      } else if (tipo === 'aviso_massa' && Array.isArray(dados.destinatarios)) {
        for (const dest of dados.destinatarios) {
          const destJid = dest.replace(/\D/g, '') + '@s.whatsapp.net';
          await sock.sendMessage(destJid, { text: dados.mensagem });
          await new Promise((r) => setTimeout(r, 800));
        }
      }
    } catch (err) {
      console.error('Erro ao enviar notificacao:', err.message);
    }
  });

  const PORT = process.env.BOT_PORT || 3002;
  app.listen(PORT, () => console.log('Servidor notificacoes na porta ' + PORT));
}

function iniciarAgendamentos() {
  setInterval(
    async () => {
      if (new Date().getHours() === 8) await enviarLembretes();
    },
    60 * 60 * 1000,
  );
  console.log('Agendamentos iniciados (lembretes diarios as 8h)');
}

async function enviarLembretes() {
  if (!sock) return;
  try {
    const amanha = await api.listarVencendoEm(1);
    for (const l of amanha) {
      const jid = l.motorista_whatsapp.replace(/\D/g, '') + '@s.whatsapp.net';
      await sock.sendMessage(jid, { text: msg.lembrete24h(l) });
      await new Promise((r) => setTimeout(r, 500));
    }
    const hoje = await api.listarVencendoEm(0);
    for (const l of hoje) {
      const jid = l.motorista_whatsapp.replace(/\D/g, '') + '@s.whatsapp.net';
      await sock.sendMessage(jid, { text: msg.lembreteHoje(l) });
      await new Promise((r) => setTimeout(r, 500));
    }
    console.log('Lembretes enviados: ' + amanha.length + ' amanha + ' + hoje.length + ' hoje');
  } catch (err) {
    console.error('Erro nos lembretes:', err.message);
  }
}

console.log('Iniciando bot WhatsApp');
iniciarServidorNotificacoes();
conectar();
