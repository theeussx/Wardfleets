const assert = require('node:assert/strict');
const test = require('node:test');

const {
  ehJidIgnorado,
  extrairDigitosTelefone,
  identificarRemetente,
} = require('../src/utils/telefone');

test('extrai o número de um JID de telefone do WhatsApp', () => {
  assert.equal(extrairDigitosTelefone('5511999999999@s.whatsapp.net'), '5511999999999');
});

test('ignora mensagens de grupo, status e newsletter', () => {
  assert.equal(ehJidIgnorado('120363012345678901@g.us'), true);
  assert.equal(ehJidIgnorado('status@broadcast'), true);
  assert.equal(ehJidIgnorado('canal@newsletter'), true);
});

test('identifica um remetente e preserva o JID original', () => {
  assert.deepEqual(identificarRemetente({ key: { remoteJid: '5511999999999@s.whatsapp.net' } }), {
    jid: '5511999999999@s.whatsapp.net',
    telefone: '5511999999999',
    ignorar: false,
  });
});

test('usa o mapeamento PN para resolver remetentes com LID', () => {
  const mensagem = { key: { remoteJid: '123456789@lid' } };
  const socket = {
    signalRepository: {
      lidMapping: {
        getPNForLID: () => '5511999999999@s.whatsapp.net',
      },
    },
  };

  assert.deepEqual(identificarRemetente(mensagem, socket), {
    jid: '123456789@lid',
    telefone: '5511999999999',
    ignorar: false,
  });
});
