const mongoose = require('mongoose');
const config = require('./env');

// Quanto tempo esperar o MongoDB responder antes de desistir. O padrão do driver
// é 30 s: tempo demais para quem está esperando a página (e para a Vercel).
const CONNECT_TIMEOUT_MS = 8000;
// Depois de uma falha, as requisições dos próximos segundos respondem na hora
// com "banco indisponível", em vez de cada uma tentar conectar de novo.
const RETRY_COOLDOWN_MS = 5000;

let connectionPromise = null;
let everConnected = false;
let lastFailureAt = 0;

const isConnected = () => mongoose.connection.readyState === 1;

const explainFailure = (error) => {
    const message = error?.message || String(error);
    if (/whitelist|not authorized to access|IP address/i.test(message)) {
        return `${message}\n   → Confira no Atlas (Network Access) se o IP desta máquina está liberado.`;
    }
    if (/querySrv|ENOTFOUND|EAI_AGAIN/i.test(message)) {
        return `${message}\n   → O endereço do cluster não foi encontrado: confira a internet e o MONGO_URI.`;
    }
    if (/auth|password|credentials/i.test(message)) {
        return `${message}\n   → Usuário ou senha do MONGO_URI recusados pelo Atlas.`;
    }
    return message;
};

/**
 * Conecta no MongoDB. Pode ser chamada várias vezes: reaproveita a conexão (ou a
 * tentativa em andamento) e, se a última tentativa falhou, tenta de novo.
 * Antes, uma falha no boot deixava o servidor sem banco até ser reiniciado.
 */
const connectDatabase = () => {
    if (connectionPromise) return connectionPromise;
    if (!config.mongoUri) {
        console.error('❌ MONGO_URI não foi definido: o site vai funcionar sem banco de dados.');
        return Promise.resolve(null);
    }
    if (Date.now() - lastFailureAt < RETRY_COOLDOWN_MS) return Promise.resolve(null);

    connectionPromise = mongoose.connect(config.mongoUri, {
        serverSelectionTimeoutMS: CONNECT_TIMEOUT_MS,
        maxPoolSize: 10
    })
        .then((connection) => {
            everConnected = true;
            console.log('🍃 MongoDB conectado com sucesso!');
            return connection;
        })
        .catch((error) => {
            lastFailureAt = Date.now();
            connectionPromise = null;
            console.error('❌ Erro ao conectar no MongoDB:', explainFailure(error));
            return null;
        });

    return connectionPromise;
};

// Já conectado antes, uma queda momentânea é refeita pelo próprio driver: só
// esperamos um pouco por ela.
const waitForReconnection = (timeoutMs) => new Promise((resolve) => {
    if (isConnected()) return resolve(true);
    const finish = () => {
        clearTimeout(timer);
        mongoose.connection.off('connected', finish);
        resolve(isConnected());
    };
    const timer = setTimeout(finish, timeoutMs);
    mongoose.connection.on('connected', finish);
});

/** true se o banco está pronto para uso (tentando conectar, se preciso). */
const ensureDatabase = async () => {
    if (isConnected()) return true;
    if (everConnected) return waitForReconnection(CONNECT_TIMEOUT_MS);
    await connectDatabase();
    return isConnected();
};

const DATABASE_UNAVAILABLE_MESSAGE = 'O banco de dados não respondeu. Tente de novo em instantes.';

/** Middleware das rotas que dependem do banco: responde 503 em vez de travar. */
const requireDatabase = async (req, res, next) => {
    try {
        if (await ensureDatabase()) return next();
    } catch (error) {
        console.error('❌ Erro ao verificar o MongoDB:', error.message);
    }
    res.set('Retry-After', '5');
    res.status(503).json({ error: DATABASE_UNAVAILABLE_MESSAGE });
};

const getDatabaseState = () => (['desconectado', 'conectado', 'conectando', 'desconectando'][mongoose.connection.readyState] || 'desconhecido');

module.exports = {
    connectDatabase,
    ensureDatabase,
    requireDatabase,
    getDatabaseState,
    DATABASE_UNAVAILABLE_MESSAGE
};
