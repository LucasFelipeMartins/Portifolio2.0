// Só em desenvolvimento explícito, e nunca na Vercel: stack trace revela caminhos
// do servidor, nomes de coleções e detalhes internos das dependências.
const isDebugEnabled = () => process.env.NODE_ENV === 'development' && !process.env.VERCEL;

const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const debug = isDebugEnabled();

    console.error('❌ API Error:', {
        message: err.message,
        stack: err.stack,
        path: req.originalUrl,
        method: req.method
    });

    // Erros não tratados não devolvem a mensagem interna: ela costuma citar a
    // coleção, o driver e a query que falharam.
    const payload = {
        error: statusCode >= 500 && !debug
            ? 'Erro interno do servidor'
            : (err.message || 'Erro interno do servidor')
    };

    if (debug && err.stack) {
        payload.stack = err.stack;
    }

    res.status(statusCode).json(payload);
};

module.exports = errorHandler;
