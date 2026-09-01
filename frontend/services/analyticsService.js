import { apiClient } from './apiClient.js';

const pad = (value) => String(value).padStart(2, '0');

/** Horário local de quem visitou, no formato AAAA-MM-DD HH:mm:ss. */
const formatLocalTime = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} `
    + `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

const resolveTimezone = () => {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch (error) {
        return '';
    }
};

const buildPayload = (overrides = {}) => {
    const now = new Date();

    return {
        page: window.location.pathname,
        referrer: document.referrer || null,
        // O fuso e o horário local não chegam ao servidor por outro caminho:
        // no back-end só existe o relógio do servidor (UTC na Vercel).
        timezone: resolveTimezone(),
        localTime: formatLocalTime(now),
        utcOffsetMinutes: -now.getTimezoneOffset(),
        language: navigator.language || '',
        screen: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        ...overrides
    };
};

export const analyticsService = {
    trackVisit: async (payload = {}) => {
        try {
            await apiClient.post('/analytics/track', buildPayload(payload), {
                keepalive: true
            });
        } catch (error) {
            if (error.status !== 429) {
                console.warn('Erro ao registrar visita:', error.message);
            }
        }
    }
};
