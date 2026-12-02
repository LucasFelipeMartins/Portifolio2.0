/** Conteúdo vindo do banco nunca entra cru no innerHTML. */
export const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Só aceita http(s) ou caminho interno, para não abrir espaço a javascript:. */
export const safeUrl = (value) => {
    const url = String(value ?? '').trim();
    if (!url) return '';
    if (/^https?:\/\//i.test(url) || (url.startsWith('/') && !url.startsWith('//'))) {
        return escapeHtml(url);
    }
    return '';
};
