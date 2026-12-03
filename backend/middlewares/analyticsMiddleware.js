const analyticsQueue = require('../queues/analyticsQueue');
const { getClientIp, getGeoFromHeaders, isApiRequest, isStaticAssetRequest } = require('../utils/requestUtils');

// As visitas do próprio dono ao painel não entram nas estatísticas.
const isAdminPage = (path = '') => path === '/admin' || path.startsWith('/admin/');

const analyticsMiddleware = (req, res, next) => {
    const path = req.path || '';
    if (!isApiRequest(path) && !isStaticAssetRequest(path) && !isAdminPage(path)) {
        const enqueueResult = analyticsQueue.enqueueVisitEvent({
            ip: getClientIp(req),
            userAgent: req.headers['user-agent'],
            page: req.originalUrl || req.path || '/',
            referrer: req.headers.referer || null,
            geoHints: getGeoFromHeaders(req),
            source: 'middleware'
        });

        if (!enqueueResult.accepted && enqueueResult.reason !== 'duplicate') {
            console.debug('Analytics descartado:', enqueueResult.reason);
        }
    }

    next();
};

module.exports = analyticsMiddleware;
