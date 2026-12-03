const homeProjectRepository = require('../repositories/homeProjectRepository');
const { createImageService } = require('./imageService');
const { querySafely } = require('../utils/safeQuery');

const images = createImageService(homeProjectRepository, { basePath: '/api/home-projects', notFoundMessage: 'Projeto não encontrado.' });

const toPublicHomeProject = (doc) => ({
    id: String(doc._id),
    title: doc.title,
    detail: doc.detail || '',
    detail_en: doc.detail_en || '',
    description: doc.description,
    description_en: doc.description_en || '',
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    image: images.resolveImageUrl(doc),
    hasUploadedImage: images.hasUpload(doc),
    repo_url: doc.repo_url || '',
    live_url: doc.live_url || '',
    order: doc.order ?? 0
});

const listHomeProjects = async () => {
    const projects = await homeProjectRepository.findAll();
    return projects.map(toPublicHomeProject);
};

/** Para a home: null quando o banco está fora do ar (a página usa a lista local). */
const listHomeProjectsSafely = () => querySafely('Projetos da home', listHomeProjects);

module.exports = {
    images,
    listHomeProjects,
    listHomeProjectsSafely,
    getHomeProjectImage: images.getImage
};
