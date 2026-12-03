const mongoose = require('mongoose');
const postRepository = require('../repositories/postRepository');
const { createImageService } = require('./imageService');
const { createError } = require('../utils/imageUpload');
const { renderMarkdown, plainExcerpt } = require('../utils/markdown');
const { withTimeout, PAGE_QUERY_TIMEOUT_MS } = require('../utils/safeQuery');

const images = createImageService(postRepository, { basePath: '/api/posts', notFoundMessage: 'Post não encontrado.' });

const POST_CATEGORIES = [
    { value: 'dica', label: 'Dica', label_en: 'Tip' },
    { value: 'novidade', label: 'Novidade', label_en: 'News' },
    { value: 'curiosidade', label: 'Curiosidade', label_en: 'Fun fact' }
];

const findCategory = (value) => POST_CATEGORIES.find((category) => category.value === value) || null;

// Posts antigos não tinham o campo: sem ele, contam como publicados.
const isPublished = (doc) => doc.published !== false;

// Data inválida vinda do banco (ex.: texto livre num campo de data) vira vazio em vez de derrubar a página.
const toIsoDate = (value) => {
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : '';
};

const formatLongDate = (value, locale = 'pt-BR') => (value
    ? new Date(value).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    : '');

/** Para onde o card do blog leva: o link externo, se houver, ou a página do post. */
const resolveHref = (doc) => doc.url || (doc.slug ? `/blog/${doc.slug}` : '');

const toPublicPost = (doc) => {
    const href = resolveHref(doc);
    return {
        id: String(doc._id),
        slug: doc.slug || '',
        title: doc.title,
        title_en: doc.title_en || '',
        description: doc.description || plainExcerpt(doc.content),
        description_en: doc.description_en || (doc.content_en ? plainExcerpt(doc.content_en) : ''),
        category: findCategory(doc.category)?.value || '',
        tags: Array.isArray(doc.tags) ? doc.tags : [],
        cover: images.resolveImageUrl(doc),
        href,
        external: /^https?:\/\//i.test(href),
        publishedAt: toIsoDate(doc.publishedAt),
        date: doc.date || '',
        readMinutes: doc.readMinutes || null,
        read_time: doc.read_time || '',
        views: doc.views || 0
    };
};

const listPublishedPosts = async () => {
    const posts = await postRepository.findAll();
    return posts.filter(isPublished).map(toPublicPost);
};

/**
 * Dados da página /blog/<slug>, com o texto já convertido em HTML. Devolve
 * null se o post não existe, é rascunho ou não tem texto próprio.
 */
const getPostPage = async (slug) => {
    if (typeof slug !== 'string' || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;

    const doc = await withTimeout(postRepository.findOne({ slug }), PAGE_QUERY_TIMEOUT_MS);
    if (!doc || !isPublished(doc) || !doc.content) return null;

    const pt = renderMarkdown(doc.content);
    const en = doc.content_en ? renderMarkdown(doc.content_en) : null;
    const category = findCategory(doc.category);
    const publishedAt = doc.publishedAt || doc.createdAt;

    return {
        ...toPublicPost(doc),
        categoryLabel: category?.label || '',
        categoryLabelEn: category?.label_en || '',
        dateIso: toIsoDate(publishedAt),
        dateLabel: formatLongDate(publishedAt, 'pt-BR'),
        readMinutes: doc.readMinutes || 1,
        html: pt.html,
        toc: pt.headings,
        htmlEn: en?.html || '',
        tocEn: en?.headings || []
    };
};

const incrementPostViews = async (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw createError('Post não encontrado', 404);
    }
    const result = await postRepository.increment(id, 'views');
    if (!result) {
        throw createError('Post não encontrado', 404);
    }
};

module.exports = {
    POST_CATEGORIES,
    findCategory,
    images,
    isPublished,
    toIsoDate,
    formatLongDate,
    listPublishedPosts,
    getPostPage,
    incrementPostViews,
    getPostImage: images.getImage
};
