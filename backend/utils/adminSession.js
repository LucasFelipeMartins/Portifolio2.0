const crypto = require('crypto');
const config = require('../config/env');
const { hashPassword, parseStoredHash, matchesHash } = require('./passwordHash');

/**
 * Login da página /admin: um único usuário, definido por ADMIN_USER e
 * ADMIN_PASSWORD_HASH. Não há tabela de usuários no banco.
 *
 * A sessão é um token assinado (HMAC) guardado num cookie HttpOnly. Ele não
 * fica salvo no servidor, o que funciona bem na Vercel, onde cada requisição
 * pode cair numa instância diferente da função.
 */

const SESSION_COOKIE = 'admin_session';
// Cookie sem segredo nenhum, legível pelo JavaScript: só avisa as páginas
// públicas que vale mostrar as ferramentas de administrador. Quem decide se a
// pessoa pode gravar é sempre o cookie HttpOnly acima.
const HINT_COOKIE = 'admin_hint';

const digest = (value) => crypto.createHash('sha256').update(String(value)).digest();

const sameText = (a, b) => crypto.timingSafeEqual(digest(a), digest(b));

const isAdminConfigured = () => Boolean(config.admin.username && parseStoredHash(config.admin.passwordHash));

const verifyCredentials = async (username, password) => {
    const stored = parseStoredHash(config.admin.passwordHash);
    if (!stored || !config.admin.username) return false;

    const userMatches = sameText(username, config.admin.username);
    // Com o usuário errado o hash ainda é calculado (contra um valor falso),
    // para a resposta demorar o mesmo e não revelar qual dos dois falhou.
    const passwordMatches = await matchesHash(password, userMatches ? stored : null);
    return userMatches && passwordMatches;
};

/* ==================== TOKEN DE SESSÃO ==================== */

const signingKey = () => (config.admin.sessionSecret
    ? digest(`admin-session:${config.admin.sessionSecret}`)
    : digest(`admin-session:${config.admin.passwordHash}`));

// Trocar a senha (ou o usuário) invalida todas as sessões abertas.
const credentialsVersion = () => digest(`${config.admin.username}:${config.admin.passwordHash}`).toString('hex').slice(0, 16);

const sign = (payload) => crypto.createHmac('sha256', signingKey()).update(payload).digest('base64url');

const sessionMaxAgeMs = () => config.admin.sessionHours * 60 * 60 * 1000;

const createSessionToken = (username, now = Date.now()) => {
    const payload = Buffer.from(JSON.stringify({
        u: username,
        exp: now + sessionMaxAgeMs(),
        v: credentialsVersion()
    })).toString('base64url');
    return `${payload}.${sign(payload)}`;
};

/** Devolve { username, expiresAt } se o token for válido, ou null. */
const readSessionToken = (token, now = Date.now()) => {
    if (!isAdminConfigured() || typeof token !== 'string') return null;

    const [payload, signature, extra] = token.split('.');
    if (!payload || !signature || extra !== undefined) return null;

    const expected = sign(payload);
    if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
        return null;
    }

    try {
        const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        if (typeof data.exp !== 'number' || data.exp <= now || data.v !== credentialsVersion()) return null;
        return { username: data.u, expiresAt: data.exp };
    } catch (error) {
        return null;
    }
};

/* ==================== COOKIES ==================== */

const parseCookies = (header = '') => header.split(';').reduce((cookies, part) => {
    const index = part.indexOf('=');
    if (index > 0) {
        const name = part.slice(0, index).trim();
        try {
            cookies[name] = decodeURIComponent(part.slice(index + 1).trim());
        } catch (error) {
            /* cookie malformado: ignora */
        }
    }
    return cookies;
}, {});

const readSessionFromRequest = (req) => readSessionToken(parseCookies(req.headers?.cookie)[SESSION_COOKIE]);

// Em produção (HTTPS) o cookie só trafega cifrado. Localmente o site roda em
// http://localhost, onde o navegador também aceita cookies Secure, mas o
// harness de testes e outras ferramentas nem sempre.
const isSecureRequest = (req) => Boolean(process.env.VERCEL)
    || config.nodeEnv === 'production'
    || req.secure
    || req.headers?.['x-forwarded-proto'] === 'https';

const cookie = (name, value, { maxAgeSeconds, httpOnly, secure }) => [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
    'SameSite=Strict',
    httpOnly ? 'HttpOnly' : '',
    secure ? 'Secure' : ''
].filter(Boolean).join('; ');

const setSessionCookies = (req, res, token) => {
    const secure = isSecureRequest(req);
    const maxAgeSeconds = Math.floor(sessionMaxAgeMs() / 1000);
    res.append('Set-Cookie', cookie(SESSION_COOKIE, token, { maxAgeSeconds, httpOnly: true, secure }));
    res.append('Set-Cookie', cookie(HINT_COOKIE, '1', { maxAgeSeconds, httpOnly: false, secure }));
};

const clearSessionCookies = (req, res) => {
    const secure = isSecureRequest(req);
    res.append('Set-Cookie', cookie(SESSION_COOKIE, '', { maxAgeSeconds: 0, httpOnly: true, secure }));
    res.append('Set-Cookie', cookie(HINT_COOKIE, '', { maxAgeSeconds: 0, httpOnly: false, secure }));
};

module.exports = {
    SESSION_COOKIE,
    HINT_COOKIE,
    hashPassword,
    isAdminConfigured,
    verifyCredentials,
    createSessionToken,
    readSessionToken,
    readSessionFromRequest,
    parseCookies,
    setSessionCookies,
    clearSessionCookies
};
