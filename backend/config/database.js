const mongoose = require('mongoose');
const config = require('./env');

let connectionPromise = null;

const connectDatabase = async () => {
    // Em ambiente serverless a mesma instância atende várias requisições:
    // a conexão é criada uma vez e reaproveitada.
    if (connectionPromise) {
        return connectionPromise;
    }

    connectionPromise = mongoose.connect(config.mongoUri)
        .then((connection) => {
            console.log('🍃 MongoDB conectado com sucesso!');
            return connection;
        })
        .catch((error) => {
            console.error('❌ Erro ao conectar no MongoDB:', error.message);
            connectionPromise = null;
            return null;
        });

    return connectionPromise;
};

module.exports = { connectDatabase };
