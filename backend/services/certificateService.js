const mongoose = require('mongoose');
const certificateRepository = require('../repositories/certificateRepository');
const { sanitizeString } = require('../utils/security');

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

const parseImage = (value) => {
    const match = typeof value === 'string' ? DATA_URL_REGEX.exec(value) : null;
    if (!match) {
        throw createError('Envie a imagem do certificado em JPEG, PNG ou WebP.');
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

/** Aceita só o formato do <input type="date">: AAAA-MM-DD. */
const parseIssuedAt = (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? '').trim());
    if (!match) {
        throw createError('Informe a data de emissão do certificado.');
    }

    const [, year, month, day] = match.map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    const isRealDate = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
    const latestAllowed = Date.now() + 24 * 60 * 60 * 1000;

    if (!isRealDate || year < 1950 || date.getTime() > latestAllowed) {
        throw createError('A data de emissão é inválida.');
    }

    return date;
};

const parseUrl = (value) => {
    const url = sanitizeString(value, { maxLength: 500 });
    if (!url) return undefined;

    try {
        const parsed = new URL(url);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.toString();
        }
    } catch (error) {
        /* cai no erro abaixo */
    }

    throw createError('O link de verificação precisa começar com http:// ou https://.');
};

const requireText = (value, maxLength, message) => {
    const text = sanitizeString(value, { maxLength });
    if (!text) {
        throw createError(message);
    }
    return text;
};

const toPublicCertificate = (doc) => {
    const id = String(doc._id);
    const version = doc.updatedAt ? new Date(doc.updatedAt).getTime() : '';

    return {
        id,
        title: doc.title,
        subject: doc.subject,
        issuer: doc.issuer,
        code: doc.code || '',
        issuedAt: doc.issuedAt ? new Date(doc.issuedAt).toISOString().slice(0, 10) : '',
        url: doc.url || '',
        imageUrl: `/api/certificates/${id}/image${version ? `?v=${version}` : ''}`
    };
};

const listCertificates = async () => {
    const certificates = await certificateRepository.findAll();
    return certificates.map(toPublicCertificate);
};

const createCertificate = async (payload = {}) => {
    const data = {
        title: requireText(payload.title, 160, 'Informe o nome do certificado.'),
        subject: requireText(payload.subject, 120, 'Informe do que é o certificado.'),
        issuer: requireText(payload.issuer, 120, 'Informe a instituição que emitiu o certificado.'),
        code: sanitizeString(payload.code, { maxLength: 120 }) || undefined,
        issuedAt: parseIssuedAt(payload.issuedAt),
        url: parseUrl(payload.url),
        image: parseImage(payload.image)
    };

    const created = await certificateRepository.create(data);
    return toPublicCertificate(created.toObject ? created.toObject() : created);
};

const assertValidId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError('Certificado não encontrado.', 404);
    }
};

const getCertificateImage = async (id) => {
    assertValidId(id);
    const certificate = await certificateRepository.findImageById(id);
    if (!certificate?.image?.data) {
        throw createError('Certificado não encontrado.', 404);
    }

    // .lean() devolve o Binary do driver, não um Buffer do Node.
    const raw = certificate.image.data;
    const data = Buffer.isBuffer(raw) ? raw : Buffer.from(raw.buffer ?? raw);

    return { data, contentType: certificate.image.contentType };
};

const deleteCertificate = async (id) => {
    assertValidId(id);
    const deleted = await certificateRepository.deleteById(id);
    if (!deleted) {
        throw createError('Certificado não encontrado.', 404);
    }
};

module.exports = {
    listCertificates,
    createCertificate,
    getCertificateImage,
    deleteCertificate
};
