const STATIC_ASSET_REGEX = /(\.jpg|\.jpeg|\.png|\.gif|\.ico|\.svg|\.css|\.js|\.map|\.pdf|\.webp|\.woff2?)$/i;

const LOCAL_IPS = new Set(['::1', '127.0.0.1', '0.0.0.0', '::ffff:127.0.0.1']);
const PRIVATE_IP_REGEX = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|fc|fd)/i;

const getClientIp = (req) => {
    if (!req) return '0.0.0.0';
    const forwarded = req.headers?.['x-forwarded-for'];
    if (forwarded) {
        return forwarded.split(',')[0].trim();
    }
    if (req.socket?.remoteAddress) {
        return req.socket.remoteAddress;
    }
    return req.ip || '0.0.0.0';
};

const isLocalIp = (ip) => {
    if (!ip) return true;
    const normalized = ip.replace(/^::ffff:/i, '');
    return LOCAL_IPS.has(ip) || LOCAL_IPS.has(normalized) || PRIVATE_IP_REGEX.test(normalized);
};

const decodeHeader = (value) => {
    if (!value) return '';
    try {
        return decodeURIComponent(value);
    } catch (error) {
        return String(value);
    }
};

const toNumber = (value) => {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : undefined;
};

/**
 * A Vercel (e a Cloudflare) já entregam a geolocalização da borda em cabeçalhos.
 * É instantâneo e sem custo — serve de base e de reserva quando o ip-api falha.
 */
const getGeoFromHeaders = (req) => {
    const headers = req?.headers || {};

    return {
        city: decodeHeader(headers['x-vercel-ip-city']),
        regionCode: decodeHeader(headers['x-vercel-ip-country-region']),
        countryCode: decodeHeader(headers['x-vercel-ip-country']) || decodeHeader(headers['cf-ipcountry']),
        latitude: toNumber(headers['x-vercel-ip-latitude']),
        longitude: toNumber(headers['x-vercel-ip-longitude']),
        timezone: decodeHeader(headers['x-vercel-ip-timezone'])
    };
};

const isStaticAssetRequest = (path = '') => STATIC_ASSET_REGEX.test(path);

const isApiRequest = (path = '') => path.startsWith('/api');

module.exports = {
    getClientIp,
    getGeoFromHeaders,
    isLocalIp,
    isStaticAssetRequest,
    isApiRequest
};
