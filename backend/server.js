const config = require('./config/env');
const { connectDatabase } = require('./config/database');
const app = require('./app');

// A conexão é iniciada assim que o módulo carrega: no servidor tradicional isso
// acontece no boot; na Vercel, no cold start da função.
const databaseReady = connectDatabase();

const startServer = async () => {
    await databaseReady;

    app.listen(config.port, () => {
        console.log(`Servidor rodando na porta ${config.port} 🚀`);
    });
};

// Na Vercel o arquivo é importado como handler serverless e não deve abrir uma
// porta; localmente (`npm start`) ele é o processo principal e sobe o servidor.
if (require.main === module) {
    startServer();
}

module.exports = app;
