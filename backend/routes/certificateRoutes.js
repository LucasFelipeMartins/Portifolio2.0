const { Router } = require('express');
const certificateController = require('../controllers/certificateController');
const certificateService = require('../services/certificateService');
const { mountImageRoute } = require('./imageRoutes');

const router = Router();

router.get('/', certificateController.getCertificates);
mountImageRoute(router, certificateService.getCertificateImage);

module.exports = router;
