const mongoose = require('mongoose');
const { resources, findResource } = require('../admin/resources');
const { parseFields, describeFields } = require('../utils/fields');
const { createError, parseImageDataUrl } = require('../utils/imageUpload');
const { renderMarkdown, estimateReadMinutes } = require('../utils/markdown');
const messageService = require('./messageService');

/**
 * Operações do painel /admin, iguais para todas as seções descritas em
 * backend/admin/resources.js.
 */

const getResource = (key) => {
    const resource = findResource(key);
    if (!resource) {
        throw createError('Seção não encontrada.', 404);
    }
    return resource;
};

const assertValidId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError('Item não encontrado.', 404);
    }
};

// Data inválida vinda do banco (ex.: texto livre num campo de data) vira vazio em vez de derrubar a página.
const toIsoDate = (value) => {
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : '';
};

/** Valores do documento no formato que os campos do formulário esperam. */
const toFormValues = (resource, doc) => Object.fromEntries(Object.entries(resource.fields).map(([name, def]) => {
    const value = doc[name];
    if (def.type === 'date') return [name, toIsoDate(value)];
    if (def.type === 'list') return [name, Array.isArray(value) ? value : []];
    if (def.type === 'bool') return [name, value === undefined ? def.defaultValue !== false : Boolean(value)];
    return [name, value ?? ''];
}));

const toAdminItem = (resource, doc) => {
    const images = resource.images;
    const hasUpload = images ? images.hasUpload(doc) : false;
    const thumb = images ? images.resolveImageUrl(doc, resource.fields.image ? doc.image : '') : '';

    return {
        id: String(doc._id),
        order: doc.order ?? null,
        values: { ...toFormValues(resource, doc), ...(resource.extraValues ? resource.extraValues(doc) : {}) },
        hasUpload,
        uploadUrl: hasUpload ? images.resolveImageUrl(doc, '') : '',
        summary: resource.summarize(doc, { thumb }),
        updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : ''
    };
};

/** Lê os campos do formulário e a imagem enviada (body.upload, em data URL). */
const buildChanges = async (resource, body, { id = null } = {}) => {
    const { set, unset } = parseFields(resource.fields, body);

    if (resource.upload) {
        const field = resource.images.field;
        if (body.upload) {
            set[field] = parseImageDataUrl(body.upload);
        } else if (body.removeUpload === true && !resource.upload.required) {
            unset[field] = 1;
        } else if (!id && resource.upload.required) {
            throw createError(`Envie a ${resource.upload.label.toLowerCase()}.`);
        }
    }

    if (resource.prepare) {
        await resource.prepare(set, unset, { id, body });
    }

    return { set, unset };
};

const list = async (key) => {
    const resource = getResource(key);
    const docs = await resource.repository.findAll();
    return docs.map((doc) => toAdminItem(resource, doc));
};

const create = async (key, body = {}) => {
    const resource = getResource(key);
    const { set } = await buildChanges(resource, body);

    if (resource.ordered) {
        // Item novo entra no fim da lista.
        const docs = await resource.repository.findAll();
        set.order = docs.reduce((max, doc) => Math.max(max, doc.order || 0), 0) + 1;
    }

    const created = await resource.repository.create(set);
    return toAdminItem(resource, created);
};

const update = async (key, id, body = {}) => {
    const resource = getResource(key);
    assertValidId(id);

    const changes = await buildChanges(resource, body, { id });
    const updated = await resource.repository.updateById(id, changes);
    if (!updated) {
        throw createError('Item não encontrado.', 404);
    }
    return toAdminItem(resource, updated);
};

const remove = async (key, id) => {
    const resource = getResource(key);
    assertValidId(id);

    const deleted = await resource.repository.deleteById(id);
    if (!deleted) {
        throw createError('Item não encontrado.', 404);
    }
};

const reorder = async (key, ids) => {
    const resource = getResource(key);
    if (!resource.ordered) {
        throw createError('Esta seção não tem ordem manual.');
    }
    if (!Array.isArray(ids) || !ids.length || ids.length > 500 || new Set(ids).size !== ids.length
        || !ids.every((id) => mongoose.isValidObjectId(id))) {
        throw createError('Lista de itens inválida.');
    }

    await resource.repository.reorder(ids);
    return list(key);
};

const setImage = async (key, id, dataUrl) => {
    const resource = getResource(key);
    if (!resource.upload) throw createError('Esta seção não aceita imagem.', 404);
    return resource.images.setImage(id, dataUrl);
};

const clearImage = async (key, id) => {
    const resource = getResource(key);
    if (!resource.upload || resource.upload.required) throw createError('Esta imagem não pode ser removida.', 400);
    return resource.images.clearImage(id);
};

/**
 * "Importar conteúdo atual": grava o conteúdo padrão (o que o site mostra
 * enquanto o banco está vazio). Só insere o que falta, casando por
 * `matchBy`: clicar duas vezes não duplica nada.
 */
const importDefaults = async (key) => {
    const resource = getResource(key);
    if (!resource.defaults?.length) {
        throw createError('Esta seção não tem conteúdo padrão para importar.');
    }

    const existing = await resource.repository.findAll();
    const missing = resource.defaults.filter((item) => !existing.some((doc) => doc[resource.matchBy] === item[resource.matchBy]));
    let nextOrder = existing.reduce((max, doc) => Math.max(max, doc.order || 0), 0);

    for (const item of missing) {
        const { set } = await buildChanges(resource, item);
        if (resource.ordered) {
            nextOrder += 1;
            set.order = nextOrder;
        }
        await resource.repository.create(set);
    }

    return { imported: missing.length, skipped: resource.defaults.length - missing.length };
};

/** O que o painel precisa para montar menus, listas e formulários. */
const describeResources = () => resources.map((resource) => ({
    key: resource.key,
    label: resource.label,
    singular: resource.singular,
    icon: resource.icon,
    description: resource.description,
    emptyNote: resource.emptyNote || '',
    publicUrl: resource.publicUrl || '',
    ordered: Boolean(resource.ordered),
    wide: Boolean(resource.wide),
    defaultsCount: resource.defaults?.length || 0,
    upload: resource.upload || null,
    fields: describeFields(resource.fields)
}));

const getSummary = async () => {
    const [messages, ...counts] = await Promise.all([
        messageService.countMessages(),
        ...resources.map((resource) => resource.repository.count())
    ]);

    return {
        messages,
        counts: Object.fromEntries(resources.map((resource, index) => [resource.key, counts[index]]))
    };
};

const previewMarkdown = (content) => {
    const text = typeof content === 'string' ? content.slice(0, 60000) : '';
    const { html, headings } = renderMarkdown(text);
    return { html, headings, readMinutes: text.trim() ? estimateReadMinutes(text) : 0 };
};

module.exports = {
    list,
    create,
    update,
    remove,
    reorder,
    setImage,
    clearImage,
    importDefaults,
    describeResources,
    getSummary,
    previewMarkdown
};
