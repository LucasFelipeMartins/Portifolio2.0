const mongoose = require('mongoose');
const { createError, parseImageDataUrl, toBuffer } = require('../utils/imageUpload');

/**
 * Imagem enviada pelo painel, igual para projetos, projetos da home, livros,
 * posts e certificados. `basePath` é o prefixo da rota pública que serve a
 * imagem (ex.: /api/projects) e o campo vem do repositório (`imageField`).
 */
const createImageService = (repository, { basePath, notFoundMessage = 'Registro não encontrado.' }) => {
    const field = repository.imageField;

    const assertValidId = (id) => {
        if (!mongoose.isValidObjectId(id)) {
            throw createError(notFoundMessage, 404);
        }
    };

    const hasUpload = (doc) => Boolean(doc?.[field]?.contentType);

    /** URL da imagem que o site deve mostrar: a enviada tem prioridade sobre o link. */
    const resolveImageUrl = (doc, fallback = doc?.image) => {
        if (hasUpload(doc)) {
            const version = doc.updatedAt ? new Date(doc.updatedAt).getTime() : Date.now();
            return `${basePath}/${doc._id}/image?v=${version}`;
        }
        return fallback || '';
    };

    const getImage = async (id) => {
        assertValidId(id);
        const doc = await repository.findImageById(id);
        if (!doc?.[field]?.data) {
            throw createError('Imagem não encontrada.', 404);
        }
        return { data: toBuffer(doc[field].data), contentType: doc[field].contentType };
    };

    const setImage = async (id, imageDataUrl) => {
        assertValidId(id);
        const updated = await repository.updateById(id, { set: { [field]: parseImageDataUrl(imageDataUrl) } });
        if (!updated) {
            throw createError(notFoundMessage, 404);
        }
        return { id: String(updated._id), image: resolveImageUrl(updated) };
    };

    const clearImage = async (id) => {
        assertValidId(id);
        const updated = await repository.updateById(id, { unset: { [field]: 1 } });
        if (!updated) {
            throw createError(notFoundMessage, 404);
        }
        return { id: String(updated._id), image: resolveImageUrl(updated) };
    };

    return { field, hasUpload, resolveImageUrl, getImage, setImage, clearImage };
};

module.exports = { createImageService };
