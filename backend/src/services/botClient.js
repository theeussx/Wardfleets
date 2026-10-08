const axios = require('axios');
require('dotenv').config();

const baseUrl = (process.env.BOT_URL || `http://localhost:${process.env.BOT_PORT || 3002}`).replace(
  /\/+$/,
  '',
);
const apiSecret = process.env.BOT_API_SECRET || 'secret-bot-uber99';
const timeout = Number(process.env.BOT_REQUEST_TIMEOUT || 4000);

async function notificarBot(tipo, dados) {
  try {
    await axios.post(
      `${baseUrl}/notify`,
      { tipo, dados },
      {
        headers: { 'x-api-secret': apiSecret },
        timeout,
      },
    );
    return true;
  } catch (error) {
    console.warn(`⚠️ Bot indisponível para notificação "${tipo}":`, error.message);
    return false;
  }
}

module.exports = { notificarBot };
