const { Router, json } = require('express');
const adminAuth = require('../middlewares/adminAuth');
const adminService = require('../services/adminService');
const messageService = require('../services/messageService');
const { resources } = require('../admin/resources');
const {
    isAdminConfigured,
    verifyCredentials,
    createSessionToken,
    readSessionFromRequest,
    setSessionCookies,
    clearSessionCookies
} = require('../utils/adminSession');
const { getClientIp } = require('../utils/requestUtils');
const { requireDatabase } = require('../config/database');

const router = Router();

/* ==================== LOGIN ==================== */

// Só tentativas erradas contam: 8 por IP a cada 15 minutos.
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 8;
const loginFailures = new Map();

const recentFailures = (ip) => {
    const entry = loginFailures.get(ip);
    if (!entry || entry.resetAt <= Date.now()) {
        loginFailures.delete(ip);
        return null;
    }
    return entry;
};

const registerFailure = (ip) => {
    const entry = recentFailures(ip) || { count: 0, resetAt: Date.now() + LOGIN_WINDOW_MS };
    entry.count += 1;
    loginFailures.set(ip, entry);
};

setInterval(() => {
    const now = Date.now();
    loginFailures.forEach((entry, ip) => entry.resetAt <= now && loginFailures.delete(ip));
}, LOGIN_WINDOW_MS).unref();

const handle = (action) => async (req, res, next) => {
    try {
        await action(req, res);
    } catch (error) {
        next(error);
    }
};

router.post('/login', json({ limit: '4kb' }), handle(async (req, res) => {
    if (!isAdminConfigured()) {
        return adminAuth.sendNotConfigured(res);
    }
    if (!adminAuth.isSameOrigin(req)) {
        return res.status(403).json({ error: 'Origem não permitida.' });
    }

    const ip = getClientIp(req);
    const failures = recentFailures(ip);
    if (failures && failures.count >= LOGIN_MAX_FAILURES) {
        res.set('Retry-After', String(Math.ceil((failures.resetAt - Date.now()) / 1000)));
        return res.status(429).json({ error: 'Muitas tentativas erradas. Aguarde alguns minutos e tente de novo.' });
    }

    const username = typeof req.body?.username === 'string' ? req.body.username.trim().slice(0, 200) : '';
    const password = typeof req.body?.password === 'string' ? req.body.password.slice(0, 200) : '';

    if (!username || !password || !(await verifyCredentials(username, password))) {
        registerFailure(ip);
        console.warn(`[Admin] Login recusado para ${ip} às ${new Date().toISOString()}`);
        return res.status(401).json({ error: 'Usuário ou senha incorretos.' });
    }

    loginFailures.delete(ip);
    setSessionCookies(req, res, createSessionToken(username));
    console.info(`[Admin] Login de ${username} às ${new Date().toISOString()}`);
    res.json({ username });
}));

router.post('/logout', (req, res) => {
    if (!adminAuth.isSameOrigin(req)) {
        return res.status(403).json({ error: 'Origem não permitida.' });
    }
    clearSessionCookies(req, res);
    res.status(204).end();
});

// Para a página /admin saber se mostra o login ou o painel, sem dar erro 401.
router.get('/session', (req, res) => {
    const session = isAdminConfigured() ? readSessionFromRequest(req) : null;
    res.set('Cache-Control', 'no-store');
    res.json({
        configured: isAdminConfigured(),
        authenticated: Boolean(session),
        username: session?.username || ''
    });
});

/* ==================== DAQUI PARA BAIXO, SÓ COM SESSÃO ==================== */

// O corpo pode trazer uma imagem em base64; só é lido depois da autenticação.
// Login e sessão (acima) não dependem do banco; daqui para baixo, tudo depende.
router.use(adminAuth, (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
}, requireDatabase, json({ limit: '4mb' }));

router.get('/resources', (req, res) => res.json(adminService.describeResources()));

router.get('/summary', handle(async (req, res) => res.json(await adminService.getSummary())));

/* ---------- Mensagens do formulário de contato ---------- */

router.get('/messages', handle(async (req, res) => res.json(await messageService.listMessages())));

router.patch('/messages/:id', handle(async (req, res) => {
    res.json(await messageService.setMessageRead(req.params.id, req.body?.read === true));
}));

router.delete('/messages/:id', handle(async (req, res) => {
    await messageService.deleteMessage(req.params.id);
    res.status(204).end();
}));

/* ---------- Pré-visualização do texto dos posts ---------- */

router.post('/posts/preview', (req, res) => res.json(adminService.previewMarkdown(req.body?.content)));

/* ---------- Seções (projetos, experiências, blog...) ---------- */

const log = (req, action) => console.info(`[Admin] ${action} ${req.params.resource}${req.params.id ? `/${req.params.id}` : ''} às ${new Date().toISOString()}`);

const resourceKeys = resources.map((resource) => resource.key);

// Express 5 não aceita regex no nome do parâmetro: a seção é conferida aqui.
router.param('resource', (req, res, next, value) => (resourceKeys.includes(value)
    ? next()
    : res.status(404).json({ error: 'Seção não encontrada.' })));

router.get('/:resource', handle(async (req, res) => res.json(await adminService.list(req.params.resource))));

router.post('/:resource', handle(async (req, res) => {
    const item = await adminService.create(req.params.resource, req.body);
    log(req, 'Criado em');
    res.status(201).json(item);
}));

router.post('/:resource/reorder', handle(async (req, res) => {
    res.json(await adminService.reorder(req.params.resource, req.body?.ids));
}));

router.post('/:resource/import-defaults', handle(async (req, res) => {
    const result = await adminService.importDefaults(req.params.resource);
    log(req, `Importados ${result.imported} itens padrão em`);
    res.json(result);
}));

router.put('/:resource/:id', handle(async (req, res) => {
    const item = await adminService.update(req.params.resource, req.params.id, req.body);
    log(req, 'Atualizado');
    res.json(item);
}));

router.delete('/:resource/:id', handle(async (req, res) => {
    await adminService.remove(req.params.resource, req.params.id);
    log(req, 'Removido');
    res.status(204).end();
}));

// Usadas pelas ferramentas de administrador das páginas públicas (trocar a
// capa de um projeto direto no card).
router.put('/:resource/:id/image', handle(async (req, res) => {
    res.json(await adminService.setImage(req.params.resource, req.params.id, req.body?.image));
}));

router.delete('/:resource/:id/image', handle(async (req, res) => {
    res.json(await adminService.clearImage(req.params.resource, req.params.id));
}));

module.exports = router;
