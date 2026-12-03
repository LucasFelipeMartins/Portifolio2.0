const { sendImage } = require('../utils/imageUpload');

/**
 * GET /:id/image → imagem enviada pelo painel (capa de projeto, livro, post ou
 * a foto do certificado). Enviar e remover ficam em /api/admin.
 */
const mountImageRoute = (router, getImage) => {
    router.get('/:id/image', async (req, res, next) => {
        try {
            sendImage(res, await getImage(req.params.id));
        } catch (error) {
            next(error);
        }
    });
};

module.exports = { mountImageRoute };
