const analyticsQueue = require('../queues/analyticsQueue');
const { getClientIp, getGeoFromHeaders } = require('../utils/requestUtils');

const trackVisit = (req, res, next) => {
    try {
        const body = req.body || {};

        const enqueueResult = analyticsQueue.enqueueVisitEvent({
            ip: getClientIp(req),
            userAgent: req.headers['user-agent'],
            page: body.page || req.headers.referer || req.originalUrl || '/',
            referrer: body.referrer || req.headers.referer || null,
            geoHints: getGeoFromHeaders(req),
            // Fuso e horário local só o navegador sabe informar.
            client: {
                timezone: body.timezone,
                localTime: body.localTime,
                utcOffsetMinutes: body.utcOffsetMinutes,
                language: body.language,
                screen: body.screen,
                viewport: body.viewport
            },
            source: 'api'
        });

        if (!enqueueResult.accepted) {
            if (enqueueResult.reason === 'rate-limit') {
                return res.status(429).json({ error: 'Limite de eventos de analytics atingido.' });
            }
            return res.status(202).json({ status: 'ignored', reason: enqueueResult.reason });
        }

        return res.status(202).json({ status: 'queued' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    trackVisit
};
