const mongoose = require('mongoose');
const certificateRepository = require('../repositories/certificateRepository');
const { sanitizeString } = require('../utils/security');
const { createError, parseImageDataUrl, toBuffer } = require('../utils/imageUpload');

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
        image: parseImageDataUrl(payload.image)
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

    return { data: toBuffer(certificate.image.data), contentType: certificate.image.contentType };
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
