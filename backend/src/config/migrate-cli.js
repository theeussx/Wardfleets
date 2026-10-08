const db = require('./database');

async function main() {
  try {
    await db.initialize();
    console.log(`✅ Banco ${db.client} preparado com sucesso.`);
  } catch (error) {
    console.error('❌ Não foi possível preparar o banco de dados:', error.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

main();
