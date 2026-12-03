const config = require('./config/env');
const { connectDatabase } = require('./config/database');
const app = require('./app');

// A conexão começa assim que o módulo carrega (no boot local ou no cold start da
// Vercel), sem segurar o servidor: as rotas que precisam do banco esperam por ela
// e, se tiver falhado, tentam de novo.
connectDatabase();

// Na Vercel o arquivo é importado como handler serverless e não deve abrir uma
// porta; localmente (`npm start`) ele é o processo principal e sobe o servidor.
if (require.main === module) {
    app.listen(config.port, () => {
        console.log(`Servidor rodando na porta ${config.port} 🚀`);
    });
}

module.exports = app;
