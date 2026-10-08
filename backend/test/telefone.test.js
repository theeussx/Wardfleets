const assert = require('node:assert/strict');
const test = require('node:test');

const {
  normalizarParaCadastro,
  numerosCompativeis,
  soDigitosUsuario,
  variantesNumeroWhatsapp,
} = require('../src/utils/telefone');

test('normaliza celular brasileiro para o formato canônico com DDI e nono dígito', () => {
  assert.equal(normalizarParaCadastro('(81) 99999-8888'), '5581999998888');
});

test('considera equivalentes números com e sem DDI e nono dígito', () => {
  assert.equal(numerosCompativeis('81999998888', '+55 81 9999-8888'), true);
});

test('remove o sufixo de dispositivo de um identificador WhatsApp', () => {
  assert.equal(soDigitosUsuario('5581999998888:7@s.whatsapp.net'), '5581999998888');
});

test('não cria variantes para identificadores de grupo ou números inválidos', () => {
  assert.deepEqual(variantesNumeroWhatsapp('120363012345678901@g.us'), []);
  assert.deepEqual(variantesNumeroWhatsapp('12345'), []);
});
