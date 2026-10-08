const express = require('express');
const router = express.Router();
const MotoristaModel = require('../models/motoristaModel');
const { variantesNumeroWhatsapp, normalizarParaCadastro } = require('../utils/telefone');
const v = require('../utils/validation');
function validar(req, res, next) {
  try {
    v.rejectUnknown(req.body, ['nome', 'whatsapp', 'cpf', 'cnh', 'endereco']);
    req.body.nome = v.text(req.body.nome, 'Nome', { max: 255 });
    if (!variantesNumeroWhatsapp(req.body.whatsapp).length)
      throw new Error('WhatsApp deve conter DDD e pelo menos 10 dígitos.');
    req.body.whatsapp = normalizarParaCadastro(req.body.whatsapp);
    req.body.cpf = v.cpf(req.body.cpf);
    req.body.cnh = v.cnh(req.body.cnh);
    req.body.endereco = v.optionalText(req.body.endereco, 'Endereço', 1000);
    next();
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}
router.get('/', async (req, res) => {
  try {
    res.json(
      await MotoristaModel.findAll(
        typeof req.query.search === 'string' ? req.query.search.slice(0, 100) : '',
      ),
    );
  } catch (e) {
    res.status(500).json({ error: 'Erro ao consultar motoristas.' });
  }
});
router.get('/buscar', async (req, res) => {
  try {
    if (!variantesNumeroWhatsapp(req.query.whatsapp).length)
      return res.status(400).json({ error: 'WhatsApp inválido.' });
    res.json(await MotoristaModel.findByWhatsapp(req.query.whatsapp));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const item = await MotoristaModel.findById(v.id(req.params.id));
    if (!item) return res.status(404).json({ error: 'Motorista não encontrado.' });
    res.json(item);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.get('/:id/pagamentos', async (req, res) => {
  try {
    res.json(await MotoristaModel.getHistoricoPagamentos(v.id(req.params.id)));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.post('/', validar, async (req, res) => {
  try {
    res.status(201).json(await MotoristaModel.create(req.body));
  } catch (e) {
    res
      .status(e.code === 'ER_DUP_ENTRY' || e.message?.includes('UNIQUE') ? 400 : 500)
      .json({ error: 'CPF, CNH ou WhatsApp já cadastrado.' });
  }
});
router.put('/:id', validar, async (req, res) => {
  try {
    res.json(await MotoristaModel.update(v.id(req.params.id), req.body));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.delete('/:id', async (req, res) => {
  try {
    await MotoristaModel.delete(v.id(req.params.id));
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
module.exports = router;
