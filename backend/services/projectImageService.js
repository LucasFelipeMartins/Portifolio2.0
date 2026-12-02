const mongoose = require('mongoose');
const { createError, parseImageDataUrl, toBuffer } = require('../utils/imageUpload');

/**
 * Regras da capa de projeto, iguais para Projects (/api/projects) e
 * ProjetosHome (/api/home-projects). `basePath` é o prefixo da rota pública.
 */
const createProjectImageService = (repository, basePath) => {
    const assertValidId = (id) => {
        if (!mongoose.isValidObjectId(id)) {
            throw createError('Projeto não encontrado.', 404);
        }
    };

    /** URL da capa que o site deve mostrar: a enviada tem prioridade sobre `image`. */
    const resolveImageUrl = (doc) => {
        if (doc.screenshot?.contentType) {
            const version = doc.updatedAt ? new Date(doc.updatedAt).getTime() : Date.now();
            return `${basePath}/${doc._id}/image?v=${version}`;
        }
        return doc.image || '';
    };

    const getImage = async (id) => {
        assertValidId(id);
        const doc = await repository.findImageById(id);
        if (!doc?.screenshot?.data) {
            throw createError('Este projeto não tem imagem enviada.', 404);
        }
        return { data: toBuffer(doc.screenshot.data), contentType: doc.screenshot.contentType };
    };

    const setImage = async (id, imageDataUrl) => {
        assertValidId(id);
        const updated = await repository.setScreenshot(id, parseImageDataUrl(imageDataUrl));
        if (!updated) {
            throw createError('Projeto não encontrado.', 404);
        }
        return { id: String(updated._id), image: resolveImageUrl(updated) };
    };

    const clearImage = async (id) => {
        assertValidId(id);
        const updated = await repository.clearScreenshot(id);
        if (!updated) {
            throw createError('Projeto não encontrado.', 404);
        }
        return { id: String(updated._id), image: resolveImageUrl(updated) };
    };

    return { resolveImageUrl, getImage, setImage, clearImage };
};

module.exports = { createProjectImageService };
