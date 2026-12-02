// Imagens enviadas pelo modo administrador (certificados e capas de projeto).
// Elas ficam no próprio documento do MongoDB: na Vercel o disco da função é
// efêmero, então um arquivo salvo em frontend/assets sumiria no próximo deploy.

// O navegador já reduz a imagem antes do envio; este é só o teto do servidor.
// Em base64 ela cresce ~33%, e o corpo precisa caber no limite de 4,5 MB da Vercel.
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

const DATA_URL_REGEX = /^data:image\/[a-z+.-]+;base64,([A-Za-z0-9+/]+={0,2})$/;

const createError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

/**
 * O tipo é decidido pelos primeiros bytes do arquivo, e não pelo que o cliente
 * declarou: assim nada além de JPEG, PNG ou WebP chega a ser servido como imagem.
 */
const detectImageType = (buffer) => {
    if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return 'image/jpeg';
    }
    if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
        return 'image/png';
    }
    if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
        return 'image/webp';
    }
    return null;
};

/** Converte o data URL enviado pelo navegador em { data, contentType, size }. */
const parseImageDataUrl = (value) => {
    const match = typeof value === 'string' ? DATA_URL_REGEX.exec(value) : null;
    if (!match) {
        throw createError('Envie a imagem em JPEG, PNG ou WebP.');
    }

    const data = Buffer.from(match[1], 'base64');
    if (data.length > MAX_IMAGE_BYTES) {
        throw createError('A imagem passou de 3 MB, mesmo depois de comprimida.', 413);
    }

    const contentType = detectImageType(data);
    if (!contentType) {
        throw createError('O arquivo enviado não é uma imagem JPEG, PNG ou WebP válida.');
    }

    return { data, contentType, size: data.length };
};

/** Com .lean() o driver devolve um Binary, e não um Buffer do Node. */
const toBuffer = (raw) => (Buffer.isBuffer(raw) ? raw : Buffer.from(raw?.buffer ?? raw));

/**
 * Responde com a imagem. A URL dela carrega a versão (?v=updatedAt), então pode
 * ficar em cache indefinidamente no navegador e na borda da Vercel.
 */
const sendImage = (res, { data, contentType }) => {
    res.set({
        'Content-Type': contentType,
        'Content-Length': String(data.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'"
    });
    res.end(data);
};

module.exports = {
    MAX_IMAGE_BYTES,
    createError,
    parseImageDataUrl,
    toBuffer,
    sendImage
};
