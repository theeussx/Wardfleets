const ManutencaoModel = require('../models/manutencaoModel');
const axios = require('axios');
require('dotenv').config();

async function notificarBot(tipo, dados) {
  try {
    await axios.post(`http://localhost:${process.env.BOT_PORT || 3002}/notify`, { tipo, dados }, {
      headers: { 'x-api-secret': process.env.BOT_API_SECRET || 'secret-bot-uber99' }, timeout: 3000,
    });
  } catch (e) { console.warn('Bot nao respondeu:', e.message); }
}

module.exports = {
  async atualizarStatus(req, res) {
    try {
      const { status, custo_estimado } = req.body;
      const manutencao = await ManutencaoModel.updateStatus(req.params.id, status, custo_estimado);
      
      // Notifica motorista quando concluído
      if (status === 'concluido' && manutencao.motorista_whatsapp) {
        await notificarBot('manutencao_concluida', {
          whatsapp: manutencao.motorista_whatsapp,
          placa: manutencao.placa,
          modelo: `${manutencao.marca} ${manutencao.modelo}`,
        });
      }
      res.json(manutencao);
    } catch (err) { res.status(400).json({ error: err.message }); }
  },
};
