const axios = require('axios');
const visitRepository = require('../repositories/visitRepository');
const config = require('../config/env');
const { sanitizeString } = require('../utils/security');
const { isLocalIp } = require('../utils/requestUtils');

const IP_API_FIELDS = 'status,message,country,countryCode,regionName,region,city,lat,lon,timezone';

const UNKNOWN_LOCATION = {
    city: '',
    region: '',
    regionCode: '',
    country: '',
    countryCode: '',
    latitude: undefined,
    longitude: undefined,
    timezone: ''
};

const normalizeIp = (ipAddress) => {
    if (!ipAddress) return '';
    return String(ipAddress).split(',')[0].trim().replace(/^::ffff:/i, '');
};

const normalizeHints = (hints = {}) => ({
    city: sanitizeString(hints.city, { maxLength: 80 }),
    region: sanitizeString(hints.region, { maxLength: 80 }),
    regionCode: sanitizeString(hints.regionCode, { maxLength: 16 }),
    country: sanitizeString(hints.country, { maxLength: 80 }),
    countryCode: sanitizeString(hints.countryCode, { maxLength: 8 }),
    latitude: Number.isFinite(hints.latitude) ? hints.latitude : undefined,
    longitude: Number.isFinite(hints.longitude) ? hints.longitude : undefined,
    timezone: sanitizeString(hints.timezone, { maxLength: 64 })
});

const fetchIpApiLocation = async (ip) => {
    try {
        const response = await axios.get(`http://ip-api.com/json/${encodeURIComponent(ip)}`, {
            params: { fields: IP_API_FIELDS },
            timeout: 5000
        });

        const data = response.data || {};
        if (data.status !== 'success') {
            return null;
        }

        return {
            city: sanitizeString(data.city, { maxLength: 80 }),
            region: sanitizeString(data.regionName, { maxLength: 80 }),
            regionCode: sanitizeString(data.region, { maxLength: 16 }),
            country: sanitizeString(data.country, { maxLength: 80 }),
            countryCode: sanitizeString(data.countryCode, { maxLength: 8 }),
            latitude: Number.isFinite(data.lat) ? data.lat : undefined,
            longitude: Number.isFinite(data.lon) ? data.lon : undefined,
            timezone: sanitizeString(data.timezone, { maxLength: 64 })
        };
    } catch (error) {
        console.debug('Falha ao resolver a localização pelo ip-api:', error.message);
        return null;
    }
};

/**
 * A geolocalização da borda (cabeçalhos da Vercel) é a base e o ip-api completa
 * com os nomes de cidade, região e país. Nada é inventado: o que não for
 * descoberto fica vazio, com a origem registrada em location.source.
 */
const resolveLocation = async (ip, hints) => {
    const base = normalizeHints(hints);
    const hasEdgeData = Boolean(base.countryCode || base.city);

    if (!ip || isLocalIp(ip)) {
        return { ...UNKNOWN_LOCATION, ...base, source: hasEdgeData ? 'edge' : 'local' };
    }

    const apiLocation = await fetchIpApiLocation(ip);
    if (!apiLocation) {
        return { ...UNKNOWN_LOCATION, ...base, source: hasEdgeData ? 'edge' : 'unknown' };
    }

    const merged = { ...UNKNOWN_LOCATION, ...base };
    Object.entries(apiLocation).forEach(([key, value]) => {
        if (value !== '' && value !== undefined) {
            merged[key] = value;
        }
    });

    return { ...merged, source: hasEdgeData ? 'edge+ip-api' : 'ip-api' };
};

const normalizeClientData = (client = {}) => {
    const offset = Number.parseInt(client.utcOffsetMinutes, 10);

    return {
        timezone: sanitizeString(client.timezone, { maxLength: 64 }),
        localTime: sanitizeString(client.localTime, { maxLength: 32 }),
        utcOffsetMinutes: Number.isFinite(offset) ? offset : undefined,
        language: sanitizeString(client.language, { maxLength: 16 }),
        screen: sanitizeString(client.screen, { maxLength: 24 }),
        viewport: sanitizeString(client.viewport, { maxLength: 24 })
    };
};

/** Monta o $set ignorando o que veio vazio, para não apagar dado já gravado. */
const buildUpdatePayload = (prefix, values) => Object.entries(values).reduce((accumulator, [key, value]) => {
    if (value !== '' && value !== undefined && value !== null) {
        accumulator[`${prefix}${key}`] = value;
    }
    return accumulator;
}, {});

const registerVisit = async ({ ip, userAgent, page, referrer, eventId, source, fingerprint, geoHints, client }) => {
    if (!eventId) {
        throw new Error('eventId é obrigatório para registrar visitas.');
    }

    const normalizedIp = normalizeIp(ip);
    const location = await resolveLocation(normalizedIp, geoHints);
    const visitor = normalizeClientData(client);
    const now = new Date();

    const update = {
        ip: normalizedIp || 'desconhecido',
        device: sanitizeString(userAgent, { maxLength: 256 }) || 'unknown',
        pageVisited: sanitizeString(page, { maxLength: 128 }) || '/',
        referrer: sanitizeString(referrer, { maxLength: 256 }) || null,
        'metadata.source': sanitizeString(source, { maxLength: 32 }) || 'unknown',
        updatedAt: now,
        ...buildUpdatePayload('location.', location),
        ...buildUpdatePayload('visitor.', visitor)
    };

    // Sem fingerprint (evento avulso) grava direto; com fingerprint, o evento do
    // navegador completa o registro que o servidor já criou para a mesma visita.
    if (!fingerprint) {
        try {
            await visitRepository.create({ eventId, timestamp: now, ...update });
        } catch (error) {
            if (error.code === 11000) {
                console.debug('Evento de analytics duplicado ignorado', { eventId });
                return;
            }
            throw error;
        }
        return;
    }

    const mergeWindowStart = new Date(now.getTime() - config.analytics.dedupeWindowMs);

    try {
        await visitRepository.upsertByFingerprint({
            fingerprint,
            since: mergeWindowStart,
            update,
            insert: { eventId, fingerprint, timestamp: now },
            source: update['metadata.source']
        });
    } catch (error) {
        if (error.code === 11000) {
            console.debug('Evento de analytics duplicado ignorado', { eventId });
            return;
        }
        throw error;
    }
};

module.exports = {
    registerVisit
};
