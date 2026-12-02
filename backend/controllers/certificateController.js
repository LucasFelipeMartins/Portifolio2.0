const certificateService = require('../services/certificateService');

const getCertificates = async (req, res, next) => {
    try {
        const certificates = await certificateService.listCertificates();
        res.json(certificates);
    } catch (error) {
        next(error);
    }
};

const getCertificateImage = async (req, res, next) => {
    try {
        const { data, contentType } = await certificateService.getCertificateImage(req.params.id);

        // A URL da imagem carrega a versão (?v=updatedAt), então pode ficar em cache
        // indefinidamente no navegador e na borda da Vercel.
        res.set({
            'Content-Type': contentType,
            'Content-Length': String(data.length),
            'Cache-Control': 'public, max-age=31536000, immutable',
            'X-Content-Type-Options': 'nosniff',
            'Content-Security-Policy': "default-src 'none'"
        });
        res.end(data);
    } catch (error) {
        next(error);
    }
};

const createCertificate = async (req, res, next) => {
    try {
        const certificate = await certificateService.createCertificate(req.body);
        console.info(`[Certificates] "${certificate.title}" cadastrado às ${new Date().toISOString()}`);
        res.status(201).json(certificate);
    } catch (error) {
        next(error);
    }
};

const deleteCertificate = async (req, res, next) => {
    try {
        await certificateService.deleteCertificate(req.params.id);
        console.info(`[Certificates] ${req.params.id} removido às ${new Date().toISOString()}`);
        res.status(204).end();
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCertificates,
    getCertificateImage,
    createCertificate,
    deleteCertificate
};
