const certificateRepository = require('../repositories/certificateRepository');
const { createImageService } = require('./imageService');

const images = createImageService(certificateRepository, { basePath: '/api/certificates', notFoundMessage: 'Certificado não encontrado.' });

const toIsoDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

const toPublicCertificate = (doc) => ({
    id: String(doc._id),
    title: doc.title,
    subject: doc.subject,
    issuer: doc.issuer,
    code: doc.code || '',
    issuedAt: toIsoDate(doc.issuedAt),
    url: doc.url || '',
    imageUrl: images.resolveImageUrl(doc, '')
});

const listCertificates = async () => {
    const certificates = await certificateRepository.findAll();
    return certificates.map(toPublicCertificate);
};

module.exports = {
    images,
    toIsoDate,
    listCertificates,
    getCertificateImage: images.getImage
};
