const ManutencaoModel = require('../models/manutencaoModel');
const { notificarBot } = require('../services/botClient');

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
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
};
