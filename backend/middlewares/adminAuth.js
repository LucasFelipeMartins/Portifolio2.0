const crypto = require('crypto');
const config = require('../config/env');

// Os dois lados viram hashes de mesmo tamanho para a comparação ser em tempo
// constante: timingSafeEqual exige buffers do mesmo comprimento.
const digest = (value) => crypto.createHash('sha256').update(String(value)).digest();

const readBearerToken = (req) => {
    const header = req.headers?.authorization || '';
    return header.startsWith('Bearer ') ? header.slice(7).trim() : '';
};

/**
 * Protege as rotas que alteram conteúdo (cadastro e remoção de certificados).
 * Sem ADMIN_TOKEN no servidor, elas ficam desligadas em vez de abertas.
 */
const adminAuth = (req, res, next) => {
    const expected = config.admin.token;
    if (!expected) {
        return res.status(503).json({ error: 'Área administrativa desativada: defina ADMIN_TOKEN no servidor.' });
    }

    const token = readBearerToken(req);
    if (!token || !crypto.timingSafeEqual(digest(token), digest(expected))) {
        return res.status(401).json({ error: 'Chave de administrador inválida.' });
    }

    next();
};

module.exports = adminAuth;
