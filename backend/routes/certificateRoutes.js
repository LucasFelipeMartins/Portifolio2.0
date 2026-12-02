const { Router, json } = require('express');
const certificateController = require('../controllers/certificateController');
const adminAuth = require('../middlewares/adminAuth');
const { createRateLimiter } = require('../middlewares/rateLimiter');

const router = Router();

// Freia tentativas de adivinhar a chave de administrador.
const adminRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 30,
    name: 'certificates-admin',
    message: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
});

// O corpo traz a imagem em base64, por isso o limite próprio (o global é 32 kb).
// Ele só é lido depois da autenticação, para ninguém fazer o servidor carregar
// megabytes sem ter a chave.
const uploadParser = json({ limit: '4mb' });

router.get('/', certificateController.getCertificates);
router.get('/:id/image', certificateController.getCertificateImage);
router.post('/', adminRateLimiter, adminAuth, uploadParser, certificateController.createCertificate);
router.delete('/:id', adminRateLimiter, adminAuth, certificateController.deleteCertificate);

module.exports = router;
