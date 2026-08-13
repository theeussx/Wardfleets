const {
  ehJidIgnorado,
  extrairDigitosTelefone,
  identificarRemetente,
} = require('./telefone');

module.exports = {
  deveIgnorarJid: ehJidIgnorado,
  extrairDigitosTelefone,
  identificarRemetente,
};
