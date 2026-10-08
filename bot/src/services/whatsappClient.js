/**
 * Cliente Baileys — gerencia a conexão com o WhatsApp
 * Lib: @whiskeysockets/baileys (gratuita, open source)
 *
 * Para migrar para Evolution API no futuro, troque apenas este arquivo.
 * Todos os handlers continuam funcionando sem alteração.
 */

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const path = require('path');
const fs = require('fs');

const AUTH_DIR = path.join(__dirname, '../../auth_info');
if (!fs.existsSync(AUTH_DIR)) fs.mkdirSync(AUTH_DIR, { recursive: true });

// Logger silencioso (só mostra erros)
const logger = pino({ level: 'silent' });

let sock = null;
let isConnected = false;

async function conectar(onMessage) {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    logger,
    printQRInTerminal: false, // Vamos imprimir manualmente abaixo
    browser: ['Fleet Manager', 'Chrome', '120.0.0'],
    generateHighQualityLinkPreview: false,
    syncFullHistory: false,
  });

  // ── QR Code ────────────────────────────────────────────────────
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log('\n📱 Escaneie o QR Code abaixo com o WhatsApp da frota:\n');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      isConnected = true;
      console.log('✅ WhatsApp conectado com sucesso!');
      console.log(`📞 Número: ${sock.user?.id?.split(':')[0]}`);
    }

    if (connection === 'close') {
      isConnected = false;
      const codigo = lastDisconnect?.error?.output?.statusCode;
      const deveReconectar = codigo !== DisconnectReason.loggedOut;

      console.log(`🔌 Desconectado (código ${codigo}). Reconectando: ${deveReconectar}`);

      if (deveReconectar) {
        setTimeout(() => conectar(onMessage), 5000);
      } else {
        console.log(
          '⚠️  Sessão encerrada. Delete a pasta auth_info e reinicie para gerar novo QR Code.',
        );
      }
    }
  });

  // ── Salva credenciais sempre que atualizar ──────────────────────
  sock.ev.on('creds.update', saveCreds);

  // ── Mensagens recebidas ─────────────────────────────────────────
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const msg of messages) {
      if (msg.key.fromMe) continue; // Ignora msgs enviadas pelo próprio bot
      if (!msg.message) continue;
      const remote = msg.key.remoteJid || '';
      if (
        remote === 'status@broadcast' ||
        remote.endsWith('@g.us') ||
        remote.endsWith('@newsletter') ||
        remote.endsWith('@broadcast')
      )
        continue;
      try {
        await onMessage(sock, msg);
      } catch (err) {
        console.error('❌ Erro ao processar mensagem:', err.message);
      }
    }
  });

  return sock;
}

// ── Helpers para envio ──────────────────────────────────────────────────────

async function enviarTexto(jid, texto) {
  if (!sock || !isConnected) {
    console.warn('⚠️  WhatsApp não conectado. Msg não enviada para:', jid);
    return;
  }
  // Normaliza JID
  const id = jid.includes('@') ? jid : `${jid.replace(/\D/g, '')}@s.whatsapp.net`;
  await sock.sendMessage(id, { text: texto });
}

async function enviarImagem(jid, url, legenda = '') {
  if (!sock || !isConnected) return;
  const id = jid.includes('@') ? jid : `${jid.replace(/\D/g, '')}@s.whatsapp.net`;
  await sock.sendMessage(id, { image: { url }, caption: legenda });
}

function getStatus() {
  return { conectado: isConnected, numero: sock?.user?.id?.split(':')[0] || null };
}

module.exports = { conectar, enviarTexto, enviarImagem, getStatus };
