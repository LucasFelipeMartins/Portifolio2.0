const { json } = require('express');
const adminAuth = require('../middlewares/adminAuth');
const { createRateLimiter } = require('../middlewares/rateLimiter');
const { sendImage } = require('../utils/imageUpload');

/**
 * GET    /:id/image  → capa enviada
 * PUT    /:id/image  → envia uma nova capa (admin)
 * DELETE /:id/image  → remove a capa enviada e volta para a imagem padrão (admin)
 */
const mountProjectImageRoutes = (router, { getImage, setImage, clearImage, name }) => {
    const adminRateLimiter = createRateLimiter({
        windowMs: 15 * 60 * 1000,
        max: 30,
        name: `${name}-admin`,
        message: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
    });

    // O corpo traz a imagem em base64 e só é lido depois da autenticação.
    const uploadParser = json({ limit: '4mb' });

    router.get('/:id/image', async (req, res, next) => {
        try {
            sendImage(res, await getImage(req.params.id));
        } catch (error) {
            next(error);
        }
    });

    router.put('/:id/image', adminRateLimiter, adminAuth, uploadParser, async (req, res, next) => {
        try {
            const result = await setImage(req.params.id, req.body?.image);
            console.info(`[${name}] capa de ${req.params.id} atualizada às ${new Date().toISOString()}`);
            res.json(result);
        } catch (error) {
            next(error);
        }
    });

    router.delete('/:id/image', adminRateLimiter, adminAuth, async (req, res, next) => {
        try {
            res.json(await clearImage(req.params.id));
        } catch (error) {
            next(error);
        }
    });
};

module.exports = { mountProjectImageRoutes };
