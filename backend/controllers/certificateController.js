const certificateService = require('../services/certificateService');

const getCertificates = async (req, res, next) => {
    try {
        res.json(await certificateService.listCertificates());
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCertificates
};
