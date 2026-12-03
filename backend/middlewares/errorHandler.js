const { DATABASE_UNAVAILABLE_MESSAGE } = require('../config/database');

// Só em desenvolvimento explícito, e nunca na Vercel: stack trace revela caminhos
// do servidor, nomes de coleções e detalhes internos das dependências.
const isDebugEnabled = () => process.env.NODE_ENV === 'development' && !process.env.VERCEL;

const DATABASE_ERRORS = new Set([
    'MongooseServerSelectionError',
    'MongoServerSelectionError',
    'MongoNetworkError',
    'MongoNetworkTimeoutError',
    'MongoPoolClearedError',
    'MongoNotConnectedError',
    'MongoTopologyClosedError'
]);

/**
 * Erros conhecidos do Mongoose/MongoDB e do leitor de JSON viram respostas com o
 * status certo e uma mensagem que diz o que fazer, em vez de "Erro interno".
 */
const classify = (err) => {
    if (err.statusCode || err.status) {
        const status = err.statusCode || err.status;
        if (err.type === 'entity.too.large') return { status: 413, message: 'O arquivo enviado é grande demais.' };
        if (err.type === 'entity.parse.failed') return { status: 400, message: 'Os dados enviados não são um JSON válido.' };
        return { status, message: err.message };
    }

    if (DATABASE_ERRORS.has(err.name) || /buffering timed out|ECONNREFUSED|ECONNRESET|ETIMEDOUT/i.test(err.message || '')) {
        return { status: 503, message: DATABASE_UNAVAILABLE_MESSAGE };
    }

    if (err.name === 'ValidationError') {
        const first = Object.values(err.errors || {})[0];
        const field = first?.path ? ` no campo "${first.path}"` : '';
        return { status: 400, message: `Valor inválido${field}.` };
    }

    if (err.name === 'CastError') {
        return { status: 400, message: `Valor inválido${err.path ? ` no campo "${err.path}"` : ''}.` };
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || err.keyPattern || {})[0];
        return { status: 409, message: `Já existe um item com esse mesmo valor${field ? ` no campo "${field}"` : ''}.` };
    }

    return { status: 500, message: err.message };
};

const errorHandler = (err, req, res, next) => {
    const { status, message } = classify(err);
    const debug = isDebugEnabled();

    console.error('❌ API Error:', {
        status,
        name: err.name,
        message: err.message,
        stack: status >= 500 ? err.stack : undefined,
        path: req.originalUrl,
        method: req.method
    });

    if (res.headersSent) {
        return next(err);
    }

    // Erros não tratados não devolvem a mensagem interna: ela costuma citar a
    // coleção, o driver e a query que falharam.
    const payload = {
        error: status === 500 && !debug
            ? 'Erro interno do servidor'
            : (message || 'Erro interno do servidor')
    };

    if (debug && status === 500 && err.stack) {
        payload.stack = err.stack;
    }

    if (status === 503) res.set('Retry-After', '5');
    res.status(status).json(payload);
};

module.exports = errorHandler;
