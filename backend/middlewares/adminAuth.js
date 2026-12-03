const { isAdminConfigured, readSessionFromRequest, clearSessionCookies } = require('../utils/adminSession');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * O cookie de sessão é SameSite=Strict, então outro site não consegue usá-lo.
 * Como segunda barreira, quem grava precisa vir da mesma origem: o navegador
 * sempre manda o cabeçalho Origin em POST, PUT, PATCH e DELETE.
 */
const isSameOrigin = (req) => {
    if (SAFE_METHODS.has(req.method)) return true;

    const origin = req.headers?.origin;
    if (!origin) return true;

    try {
        const host = req.headers['x-forwarded-host'] || req.headers.host;
        return new URL(origin).host === host;
    } catch (error) {
        return false;
    }
};

const sendNotConfigured = (res) => res.status(503).json({
    error: 'Área administrativa desativada: defina ADMIN_USER e ADMIN_PASSWORD_HASH no servidor.'
});

/**
 * Protege tudo o que grava no banco: o painel /admin e as ferramentas de
 * administrador das páginas públicas. Exige a sessão aberta pelo login.
 */
const adminAuth = (req, res, next) => {
    if (!isAdminConfigured()) {
        return sendNotConfigured(res);
    }

    if (!isSameOrigin(req)) {
        return res.status(403).json({ error: 'Origem não permitida.' });
    }

    const session = readSessionFromRequest(req);
    if (!session) {
        // Apaga também o aviso das páginas públicas, que senão continuariam
        // mostrando botões que não funcionam mais.
        clearSessionCookies(req, res);
        return res.status(401).json({ error: 'Sua sessão expirou. Entre de novo na página de administrador.' });
    }

    req.admin = session;
    next();
};

module.exports = adminAuth;
module.exports.isSameOrigin = isSameOrigin;
module.exports.sendNotConfigured = sendNotConfigured;
